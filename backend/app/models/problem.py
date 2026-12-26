from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Date, PrimaryKeyConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class Topic(Base):
    __tablename__ = 'topics'
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    slug = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    icon = Column(String(50))
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    problems = relationship("Problem", back_populates="topic")

class Tag(Base):
    __tablename__ = 'tags'
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), unique=True, nullable=False)
    
    problems = relationship("ProblemTag", back_populates="tag")

class Problem(Base):
    __tablename__ = 'problems'
    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    slug = Column(String(200), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String(20), nullable=False)
    topic_id = Column(Integer, ForeignKey('topics.id'))
    score = Column(Integer, nullable=False)
    constraints = Column(Text)
    input_format = Column(Text)
    output_format = Column(Text)
    examples = Column(Text) # JSON string
    hints = Column(Text) # JSON string
    editorial = Column(Text)
    supported_languages = Column(String(200), default='python,javascript,java,cpp')
    is_active = Column(Boolean, default=True)
    solve_count = Column(Integer, default=0)
    attempt_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    topic = relationship("Topic", back_populates="problems")
    test_cases = relationship("TestCase", back_populates="problem")
    tags = relationship("ProblemTag", back_populates="problem")
    submissions = relationship("Submission", back_populates="problem")
    user_problems = relationship("UserProblem", back_populates="problem")

class ProblemTag(Base):
    __tablename__ = 'problem_tags'
    problem_id = Column(Integer, ForeignKey('problems.id'), primary_key=True)
    tag_id = Column(Integer, ForeignKey('tags.id'), primary_key=True)
    
    problem = relationship("Problem", back_populates="tags")
    tag = relationship("Tag", back_populates="problems")

class TestCase(Base):
    __tablename__ = 'test_cases'
    id = Column(Integer, primary_key=True, autoincrement=True)
    problem_id = Column(Integer, ForeignKey('problems.id'), nullable=False)
    input = Column(Text, nullable=False)
    expected_output = Column(Text, nullable=False)
    is_sample = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)
    
    problem = relationship("Problem", back_populates="test_cases")

class ScoringConfig(Base):
    __tablename__ = 'scoring_config'
    id = Column(Integer, primary_key=True, autoincrement=True)
    difficulty = Column(String(20), unique=True, nullable=False)
    points = Column(Integer, nullable=False)

class DailyProblem(Base):
    __tablename__ = 'daily_problems'
    id = Column(Integer, primary_key=True, autoincrement=True)
    problem_id = Column(Integer, ForeignKey('problems.id'), nullable=False)
    date = Column(Date, unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
