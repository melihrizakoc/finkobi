from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import pymysql

# PyMySQL'i mysqldb olarak kullan
pymysql.install_as_MySQLdb()

# MySQL bağlantı URL'si
DATABASE_URL = "mysql+pymysql://root:mysql2025@localhost:3306/finkobi"

engine = create_engine(DATABASE_URL, echo=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()