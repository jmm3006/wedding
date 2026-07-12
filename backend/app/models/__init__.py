import datetime as dt

from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text

from ..database import Base


class AdminUser(Base):
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class SiteContent(Base):
    """Singleton-style row holding all editable copy & settings for the site."""

    __tablename__ = "site_content"

    id = Column(Integer, primary_key=True, index=True)

    # Hero
    bride_name = Column(String(120), default="Malika")
    groom_name = Column(String(120), default="Sardor")
    hero_subtitle = Column(String(255), default="Bizning sevgi hikoyamiz nishonlanmoqda")
    wedding_date = Column(DateTime, default=lambda: dt.datetime.utcnow() + dt.timedelta(days=60))
    wedding_venue = Column(String(255), default="Tashkent, Uzbekiston")
    wedding_address = Column(Text, default="")
    hero_background_url = Column(String(500), default="")
    venue_latitude = Column(String(32), default="")
    venue_longitude = Column(String(32), default="")
    maps_url = Column(String(500), default="")

    # Story
    story_title = Column(String(255), default="Bizning hikoyamiz")
    story_text = Column(Text, default="Bu yerga sevgi hikoyangizni yozing...")

    # Parents
    bride_parents = Column(String(255), default="")
    groom_parents = Column(String(255), default="")

    # Countdown / RSVP deadline
    rsvp_deadline = Column(DateTime, nullable=True)

    # Quotes
    quote_text = Column(Text, default="")
    quote_author = Column(String(120), default="")

    # Theme
    primary_color = Column(String(20), default="#C9A15A")
    secondary_color = Column(String(20), default="#0B0B0E")
    accent_color = Column(String(20), default="#F5EFE0")
    heading_font = Column(String(80), default="Playfair Display")
    body_font = Column(String(80), default="Cormorant Garamond")
    images_float = Column(Boolean, default=True)
    particle_density = Column(String(16), default="medium")  # low | medium | high
    custom_css = Column(Text, default="")

    # Bo'limlarni yoqish/o'chirish
    show_gallery = Column(Boolean, default=True)
    show_schedule = Column(Boolean, default=True)
    show_guestbook = Column(Boolean, default=True)
    show_video = Column(Boolean, default=True)
    show_quote = Column(Boolean, default=True)
    show_location = Column(Boolean, default=True)

    # SEO
    seo_title = Column(String(255), default="Malika & Sardor - To'y taklifnomasi")
    seo_description = Column(String(500), default="Bizning to'yimizga taklif etamiz")

    # Footer
    footer_text = Column(String(255), default="Sevgi bilan yaratilgan")

    # Language
    language = Column(String(8), default="uz")

    updated_at = Column(DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow)


class GalleryImage(Base):
    __tablename__ = "gallery_images"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String(500), nullable=False)
    caption = Column(String(255), default="")
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class MusicTrack(Base):
    __tablename__ = "music_tracks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), default="")
    artist = Column(String(255), default="")
    url = Column(String(500), nullable=False)
    cover_url = Column(String(500), default="")
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class VideoItem(Base):
    __tablename__ = "video_item"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String(500), default="")
    poster_url = Column(String(500), default="")
    caption = Column(String(255), default="")


class ScheduleItem(Base):
    __tablename__ = "schedule_items"

    id = Column(Integer, primary_key=True, index=True)
    time_label = Column(String(80), default="")
    title = Column(String(255), default="")
    description = Column(Text, default="")
    sort_order = Column(Integer, default=0)


class RSVPEntry(Base):
    __tablename__ = "rsvp_entries"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(64), default="")
    email = Column(String(255), default="")
    attending = Column(Boolean, default=True)
    guests_count = Column(Integer, default=1)
    message = Column(Text, default="")
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class GuestbookEntry(Base):
    __tablename__ = "guestbook_entries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow)
