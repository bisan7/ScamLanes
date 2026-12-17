
from app.database.connection import Base, engine
from app.models import User


def init_db():
    Base.metadata.create_all(bind=engine)
