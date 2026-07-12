from typing import Generic, List, Optional, Type, TypeVar

from sqlalchemy.orm import Session

ModelType = TypeVar("ModelType")


class BaseRepository(Generic[ModelType]):
    """Encapsulates all direct DB access for a given SQLAlchemy model."""

    def __init__(self, model: Type[ModelType]):
        self.model = model

    def get(self, db: Session, id_: int) -> Optional[ModelType]:
        return db.query(self.model).filter(self.model.id == id_).first()

    def list(self, db: Session, order_by=None) -> List[ModelType]:
        query = db.query(self.model)
        if order_by is not None:
            query = query.order_by(order_by)
        return query.all()

    def create(self, db: Session, obj_in: dict) -> ModelType:
        obj = self.model(**obj_in)
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    def update(self, db: Session, db_obj: ModelType, obj_in: dict) -> ModelType:
        for field, value in obj_in.items():
            if value is not None:
                setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: ModelType) -> None:
        db.delete(db_obj)
        db.commit()
