import datetime as dt
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Auth ----------
class LoginRequest(BaseModel):
    username: str
    password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---------- Site content ----------
class SiteContentBase(BaseModel):
    bride_name: str
    groom_name: str
    hero_subtitle: str
    wedding_date: dt.datetime
    wedding_venue: str
    wedding_address: str
    hero_background_url: str
    venue_latitude: str = ""
    venue_longitude: str = ""
    maps_url: str = ""
    story_title: str
    story_text: str
    bride_parents: str
    groom_parents: str
    rsvp_deadline: Optional[dt.datetime] = None
    quote_text: str
    quote_author: str
    primary_color: str
    secondary_color: str
    accent_color: str
    heading_font: str
    body_font: str
    images_float: bool = True
    particle_density: str = "medium"
    custom_css: str = ""
    show_gallery: bool = True
    show_schedule: bool = True
    show_guestbook: bool = True
    show_video: bool = True
    show_quote: bool = True
    show_location: bool = True
    seo_title: str
    seo_description: str
    footer_text: str
    language: str


class SiteContentUpdate(BaseModel):
    bride_name: Optional[str] = None
    groom_name: Optional[str] = None
    hero_subtitle: Optional[str] = None
    wedding_date: Optional[dt.datetime] = None
    wedding_venue: Optional[str] = None
    wedding_address: Optional[str] = None
    hero_background_url: Optional[str] = None
    venue_latitude: Optional[str] = None
    venue_longitude: Optional[str] = None
    maps_url: Optional[str] = None
    story_title: Optional[str] = None
    story_text: Optional[str] = None
    bride_parents: Optional[str] = None
    groom_parents: Optional[str] = None
    rsvp_deadline: Optional[dt.datetime] = None
    quote_text: Optional[str] = None
    quote_author: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    accent_color: Optional[str] = None
    heading_font: Optional[str] = None
    body_font: Optional[str] = None
    images_float: Optional[bool] = None
    particle_density: Optional[str] = None
    custom_css: Optional[str] = None
    show_gallery: Optional[bool] = None
    show_schedule: Optional[bool] = None
    show_guestbook: Optional[bool] = None
    show_video: Optional[bool] = None
    show_quote: Optional[bool] = None
    show_location: Optional[bool] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    footer_text: Optional[str] = None
    language: Optional[str] = None


class SiteContentOut(SiteContentBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    updated_at: dt.datetime


# ---------- Gallery ----------
class GalleryImageBase(BaseModel):
    url: str
    caption: str = ""
    sort_order: int = 0


class GalleryImageCreate(GalleryImageBase):
    pass


class GalleryImageUpdate(BaseModel):
    url: Optional[str] = None
    caption: Optional[str] = None
    sort_order: Optional[int] = None


class GalleryImageOut(GalleryImageBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: dt.datetime


# ---------- Music ----------
class MusicTrackBase(BaseModel):
    title: str = ""
    artist: str = ""
    url: str
    cover_url: str = ""
    is_active: bool = True
    sort_order: int = 0


class MusicTrackCreate(MusicTrackBase):
    pass


class MusicTrackUpdate(BaseModel):
    title: Optional[str] = None
    artist: Optional[str] = None
    url: Optional[str] = None
    cover_url: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class MusicTrackOut(MusicTrackBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: dt.datetime


# ---------- Video ----------
class VideoItemUpdate(BaseModel):
    url: Optional[str] = None
    poster_url: Optional[str] = None
    caption: Optional[str] = None


class VideoItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    url: str
    poster_url: str
    caption: str


# ---------- Schedule ----------
class ScheduleItemBase(BaseModel):
    time_label: str
    title: str
    description: str = ""
    sort_order: int = 0


class ScheduleItemCreate(ScheduleItemBase):
    pass


class ScheduleItemUpdate(BaseModel):
    time_label: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None


class ScheduleItemOut(ScheduleItemBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- RSVP ----------
class RSVPCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255)
    phone: str = ""
    email: Optional[str] = ""
    attending: bool = True
    guests_count: int = Field(1, ge=1, le=20)
    message: str = ""


class RSVPOut(RSVPCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: dt.datetime


# ---------- Guestbook ----------
class GuestbookCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)


class GuestbookOut(GuestbookCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: dt.datetime


# ---------- Upload ----------
class UploadResponse(BaseModel):
    url: str
    filename: str
