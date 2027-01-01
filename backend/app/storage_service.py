from functools import lru_cache

from supabase import create_client

from .config import settings


ATTACHMENT_BUCKET = "proof-investigation-attachments"
MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024


class StorageServiceError(Exception):
    """A safe, user-facing storage failure."""


class StorageConfigurationError(StorageServiceError):
    """Storage credentials or bucket configuration are unavailable."""


class StorageObjectNotFound(StorageServiceError):
    """The requested Storage object does not exist."""


def _status_code(error: Exception) -> int | None:
    status = getattr(error, "status_code", None) or getattr(error, "status", None)
    response = getattr(error, "response", None)
    status = status or getattr(response, "status_code", None)
    if isinstance(status, str) and status.isdigit():
        status = int(status)
    return status if isinstance(status, int) else None


class SupabaseStorageService:
    def __init__(self, url: str | None = None, key: str | None = None) -> None:
        self._url = url if url is not None else settings.supabase_url
        self._key = key if key is not None else settings.supabase_key
        self.bucket = ATTACHMENT_BUCKET
        self._client = None

    def _bucket(self):
        if not self._url or not self._key:
            raise StorageConfigurationError("Supabase Storage is not configured")
        if self._client is None:
            try:
                self._client = create_client(self._url, self._key)
            except Exception as error:
                raise StorageConfigurationError(
                    "Supabase Storage could not be initialized"
                ) from error
        try:
            return self._client.storage.from_(self.bucket)
        except Exception as error:
            raise StorageServiceError("Storage bucket access failed") from error

    @staticmethod
    def _translate(error: Exception, operation: str) -> StorageServiceError:
        if _status_code(error) == 404:
            return StorageObjectNotFound(f"Storage object not found during {operation}")
        return StorageServiceError(f"Storage {operation} failed")

    def upload(
        self, path: str, content: bytes, content_type: str, *, upsert: bool = False
    ) -> None:
        try:
            self._bucket().upload(
                path,
                content,
                file_options={
                    "content-type": content_type,
                    "upsert": "true" if upsert else "false",
                    "x-upsert": "true" if upsert else "false",
                },
            )
        except StorageServiceError:
            raise
        except Exception as error:
            raise self._translate(error, "upload") from error

    def download(self, path: str) -> bytes:
        try:
            return self._bucket().download(path)
        except StorageServiceError:
            raise
        except Exception as error:
            raise self._translate(error, "download") from error

    def delete_many(self, paths: list[str]) -> None:
        if not paths:
            return
        try:
            result = self._bucket().remove(paths)
            if isinstance(result, list):
                for item in result:
                    if isinstance(item, dict) and item.get("error"):
                        raise StorageServiceError("Storage deletion failed")
        except StorageServiceError:
            raise
        except Exception as error:
            raise self._translate(error, "deletion") from error

    def delete(self, path: str) -> None:
        self.delete_many([path])


@lru_cache(maxsize=1)
def get_storage_service() -> SupabaseStorageService:
    return SupabaseStorageService()
