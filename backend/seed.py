"""Ixtiyoriy: namunaviy ma'lumotlar bilan bazani to'ldirish.
Ishga tushirish: python3 seed.py  (backend papkasi ichida, venv faollashtirilgan holda)
"""
from app.database import Base, SessionLocal, engine
from app import models
from app.services.auth_service import bootstrap_admin

Base.metadata.create_all(bind=engine)
db = SessionLocal()

bootstrap_admin(db)

if not db.query(models.ScheduleItem).first():
    db.add_all([
        models.ScheduleItem(time_label="16:00", title="Mehmonlarni kutib olish", description="Kirish eshigi oldida", sort_order=1),
        models.ScheduleItem(time_label="17:00", title="Nikoh marosimi", description="Bosh zalda", sort_order=2),
        models.ScheduleItem(time_label="18:30", title="Ziyofat", description="Kechki ovqat va tabriklar", sort_order=3),
        models.ScheduleItem(time_label="21:00", title="Raqs kechasi", description="Musiqa va raqslar", sort_order=4),
    ])

content = db.query(models.SiteContent).first()
if not content:
    content = models.SiteContent()
    db.add(content)

db.commit()
db.close()
print("Seed muvaffaqiyatli yakunlandi.")
