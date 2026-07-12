from .. import models
from .base import BaseRepository

admin_user_repo = BaseRepository(models.AdminUser)
site_content_repo = BaseRepository(models.SiteContent)
gallery_repo = BaseRepository(models.GalleryImage)
music_repo = BaseRepository(models.MusicTrack)
video_repo = BaseRepository(models.VideoItem)
schedule_repo = BaseRepository(models.ScheduleItem)
rsvp_repo = BaseRepository(models.RSVPEntry)
guestbook_repo = BaseRepository(models.GuestbookEntry)
