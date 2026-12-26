import subprocess
import tempfile
import shutil
import os
import sys
import time
from typing import Dict, Any, List
from ..config import get_settings

settings = get_settings()

# Minimal safe env keys so backend secrets (SECRET_KEY, AI_API_KEY, DATABASE_URL)
# are never exposed to user-submitted code processes.
_SAFE_ENV_KEYS = {
    'PATH', 'PATHEXT', 'SYSTEMROOT', 'TEMP', 'TMP', 'WINDIR',
    'HOME', 'LANG', 'LC_ALL', 'JAVA_HOME', 'USERPROFILE',
}


def _sanitized_env() -> Dict[str, str]:
    return {k: v for k, v in os.environ.items() if k.upper() in _SAFE_ENV_KEYS}


def get_available_languages() -> List[Dict[str, Any]]:
    checks = [
        ('python', 'Python 3', sys.executable or shutil.which('python')),
        ('javascript', 'JavaScript (Node.js)', shutil.which('node')),
        ('java', 'Java', shutil.which('javac') and shutil.which('java')),
        ('cpp', 'C++', shutil.which('g++')),
    ]
    return [
        {'id': lang_id, 'name': name, 'available': bool(available)}
        for lang_id, name, available in checks
    ]


class CodeRunner:
    """Isolated temporary-directory subprocess runner.

    NOTE: This runs submitted code in a separate subprocess with a timeout and
    sanitized environment (never inside the API process). For full untrusted
    production multi-tenant isolation, run execution inside Docker containers
    with cgroup CPU/memory/network limits.
    """

    def run(
        self,
        language: str,
        code: str,
        input_data: str = "",
        timeout: int = settings.CODE_EXECUTION_TIMEOUT,
    ) -> Dict[str, Any]:
        if not code or not code.strip():
            return {
                'output': '',
                'error': 'Runtime Error: Code cannot be empty.',
                'runtime_ms': 0,
                'memory_kb': 0,
            }

        lang = (language or '').strip().lower()
        temp_dir = tempfile.mkdtemp(prefix='ce_run_')
        output = ""
        error = ""
        runtime_ms = 0
        memory_kb = 0
        env = _sanitized_env()

        try:
            if lang == 'python':
                file_path = os.path.join(temp_dir, 'solution.py')
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(code)
                py_exec = sys.executable or 'python'
                cmd = [py_exec, '-I', file_path]

            elif lang == 'javascript':
                node_path = shutil.which('node')
                if not node_path:
                    return {
                        'output': '',
                        'error': 'Compilation Error: Node.js is not installed on the server.',
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                file_path = os.path.join(temp_dir, 'solution.js')
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(code)
                cmd = [node_path, file_path]

            elif lang == 'java':
                javac_path = shutil.which('javac')
                java_path = shutil.which('java')
                if not javac_path or not java_path:
                    return {
                        'output': '',
                        'error': 'Compilation Error: Java (javac/java) is not installed on the server.',
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                file_path = os.path.join(temp_dir, 'Main.java')
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(code)
                try:
                    compile_proc = subprocess.run(
                        [javac_path, '-encoding', 'UTF-8', file_path],
                        capture_output=True,
                        text=True,
                        encoding='utf-8',
                        errors='replace',
                        cwd=temp_dir,
                        timeout=15,
                        env=env,
                        shell=False,
                    )
                except subprocess.TimeoutExpired:
                    return {
                        'output': '',
                        'error': 'Compilation Error: Compilation timed out.',
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                if compile_proc.returncode != 0:
                    return {
                        'output': '',
                        'error': f"Compilation Error:\n{compile_proc.stderr.strip()}",
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                cmd = [java_path, f'-Xmx{settings.CODE_EXECUTION_MEMORY_MB}m', 'Main']

            elif lang == 'cpp':
                gpp_path = shutil.which('g++')
                if not gpp_path:
                    return {
                        'output': '',
                        'error': 'Compilation Error: C++ compiler (g++) is not installed on this server. Please use Python, JavaScript, or Java.',
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                file_path = os.path.join(temp_dir, 'solution.cpp')
                out_name = 'solution.exe' if os.name == 'nt' else 'solution'
                out_path = os.path.join(temp_dir, out_name)
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(code)
                try:
                    compile_proc = subprocess.run(
                        [gpp_path, '-O2', '-std=c++17', file_path, '-o', out_path],
                        capture_output=True,
                        text=True,
                        encoding='utf-8',
                        errors='replace',
                        cwd=temp_dir,
                        timeout=15,
                        env=env,
                        shell=False,
                    )
                except subprocess.TimeoutExpired:
                    return {
                        'output': '',
                        'error': 'Compilation Error: Compilation timed out.',
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                if compile_proc.returncode != 0:
                    return {
                        'output': '',
                        'error': f"Compilation Error:\n{compile_proc.stderr.strip()}",
                        'runtime_ms': 0,
                        'memory_kb': 0,
                    }
                cmd = [out_path]

            else:
                return {
                    'output': '',
                    'error': f'Unsupported language: {language}',
                    'runtime_ms': 0,
                    'memory_kb': 0,
                }

            start_time = time.time()
            try:
                process = subprocess.run(
                    cmd,
                    input=input_data or "",
                    capture_output=True,
                    text=True,
                    encoding='utf-8',
                    errors='replace',
                    timeout=timeout,
                    cwd=temp_dir,
                    env=env,
                    shell=False,
                )
                runtime_ms = int((time.time() - start_time) * 1000)
                output = (process.stdout or "").replace('\r\n', '\n')
                if process.returncode != 0:
                    stderr = (process.stderr or "").replace('\r\n', '\n').strip()
                    error = stderr if stderr else f"Runtime Error (Exit code: {process.returncode})"
            except subprocess.TimeoutExpired:
                error = 'Time Limit Exceeded'
                runtime_ms = timeout * 1000
            except FileNotFoundError as exc:
                error = f'Compilation Error: Required runtime not found ({exc.filename}).'
        finally:
            shutil.rmtree(temp_dir, ignore_errors=True)

        return {
            'output': output,
            'error': error,
            'runtime_ms': runtime_ms,
            'memory_kb': memory_kb,
        }
