from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from ..core.security import verify_admin_password, create_access_token

router = APIRouter()


class LoginRequest(BaseModel):
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str


@router.post("/login", response_model=LoginResponse)
def login(credentials: LoginRequest):
    """Admin login endpoint."""
    if not verify_admin_password(credentials.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password"
        )

    access_token = create_access_token(data={"role": "admin"})

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
