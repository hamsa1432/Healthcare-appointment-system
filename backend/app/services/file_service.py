import os
import uuid
from flask import current_app
from PIL import Image


ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_IMAGE_SIZE = (800, 800)


def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def save_profile_image(file):
    """Save and resize a profile image.

    Args:
        file: FileStorage object from Flask request

    Returns:
        Relative path to the saved image, or None on failure.
    """
    if not file or not allowed_file(file.filename):
        return None

    upload_folder = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    os.makedirs(upload_folder, exist_ok=True)

    ext = file.filename.rsplit('.', 1)[1].lower()
    filename = f'{uuid.uuid4().hex}.{ext}'
    filepath = os.path.join(upload_folder, filename)

    try:
        img = Image.open(file.stream)
        img.thumbnail(MAX_IMAGE_SIZE, Image.LANCZOS)
        img.save(filepath, quality=85, optimize=True)
        return f'/uploads/{filename}'
    except Exception as e:
        print(f'[FILE] Error saving image: {e}')
        return None


def delete_file(filepath):
    """Delete a file from disk."""
    if filepath:
        full_path = os.path.join(
            current_app.config.get('UPLOAD_FOLDER', 'uploads'),
            os.path.basename(filepath)
        )
        if os.path.exists(full_path):
            os.remove(full_path)
