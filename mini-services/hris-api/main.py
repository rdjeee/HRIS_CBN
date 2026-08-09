"""
HRIS PT Cyber Blitz Nusantara - FastAPI Backend
Sistem SDM Terintegrasi

Database: MySQL (PhpMyAdmin)
Port: 8000
"""

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date, time
from enum import Enum
import json

app = FastAPI(
    title="HRIS PT Cyber Blitz Nusantara API",
    description="Sistem SDM Terintegrasi - Backend API",
    version="2.1.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# Enums
# ============================================================

class UserRole(str, Enum):
    hrd = "hrd"
    karyawan = "karyawan"
    super_admin = "super_admin"

class AttendanceCategory(str, Enum):
    excellent = "excellent"
    normal = "normal"
    bad = "bad"
    danger = "danger"

class WorkMode(str, Enum):
    wfo = "wfo"
    wfa = "wfa"
    sppd = "sppd"

class SDLCMethodology(str, Enum):
    scrum = "scrum"
    kanban = "kanban"

class ProjectStatus(str, Enum):
    planning = "planning"
    active = "active"
    done = "done"
    on_hold = "on_hold"

class TicketStatus(str, Enum):
    todo = "todo"
    in_progress = "in_progress"
    ready_for_qa = "ready_for_qa"
    in_review = "in_review"
    done = "done"
    blocked = "blocked"

class TicketPriority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"

class TicketType(str, Enum):
    feature = "feature"
    bug = "bug"
    technical_debt = "technical_debt"
    change_request = "change_request"

class DoubleJobStatus(str, Enum):
    requested = "requested"
    approved = "approved"
    active = "active"
    completed = "completed"
    rejected = "rejected"

# ============================================================
# Pydantic Models
# ============================================================

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    user: Optional[dict] = None
    token: Optional[str] = None
    message: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    position: Optional[str] = None
    department: Optional[str] = None
    skills: List[str] = []
    is_team_lead: bool = False
    lead_project_id: Optional[str] = None
    avatar: Optional[str] = None

class AttendanceCheckIn(BaseModel):
    user_id: str
    work_mode: WorkMode
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    late_reason: Optional[str] = None
    sppd_origin: Optional[str] = None
    sppd_eta: Optional[int] = None

class AttendanceResponse(BaseModel):
    id: str
    user_id: str
    user_name: Optional[str] = None
    date: str
    check_in: str
    category: AttendanceCategory
    work_mode: WorkMode
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_within_geofence: Optional[bool] = None
    late_reason: Optional[str] = None

class ProjectResponse(BaseModel):
    id: str
    name: str
    description: str
    methodology: SDLCMethodology
    status: ProjectStatus
    team_lead_id: str
    team_lead_name: str
    member_ids: List[str] = []
    deadline: str
    sprint_count: Optional[int] = None
    current_sprint: Optional[int] = None
    sprint_duration: Optional[int] = None
    wip_limit: Optional[int] = None

class TicketResponse(BaseModel):
    id: str
    project_id: str
    sprint_id: Optional[str] = None
    title: str
    description: str
    status: TicketStatus
    priority: TicketPriority
    type: TicketType
    assignee_id: str
    assignee_name: str
    co_assignee_id: Optional[str] = None
    co_assignee_name: Optional[str] = None
    staging_url: Optional[str] = None
    cycle_time_hours: Optional[float] = None
    qa_result: Optional[str] = None
    test_pass_rate: Optional[float] = None
    is_carryover: bool = False
    is_change_request: bool = False

class KPIResponse(BaseModel):
    id: str
    user_id: str
    user_name: Optional[str] = None
    period: str
    quality_score: float
    delivery_score: float
    collaboration_score: float
    attendance_score: float
    double_job_bonus: float
    total_score: float
    completion_rate: float
    burnout_index: float
    carryover_count: int
    bug_count: int

class DoubleJobResponse(BaseModel):
    id: str
    employee_id: str
    employee_name: str
    source_project_id: str
    source_project_name: str
    target_project_id: str
    target_project_name: str
    status: DoubleJobStatus
    kpi_bonus_points: float
    approved_by_name: Optional[str] = None

class GeofenceConfig(BaseModel):
    id: str
    name: str
    latitude: float
    longitude: float
    radius_meters: int
    is_active: bool

class GeofenceUpdate(BaseModel):
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    radius_meters: Optional[int] = None
    is_active: Optional[bool] = None

class BurnoutAlertResponse(BaseModel):
    user_id: str
    user_name: str
    overtime_ratio: float
    double_job_count: int
    risk_level: str
    recommended_action: str

class SDLCRecommendation(BaseModel):
    deadline: str
    recommended: SDLCMethodology
    reason: str

class CategorizeTimeRequest(BaseModel):
    check_in_time: str  # HH:MM format

class CategorizeTimeResponse(BaseModel):
    category: AttendanceCategory
    requires_reason: bool
    description: str

# ============================================================
# Mock Data Store (in production, replace with MySQL)
# ============================================================

MOCK_USERS = [
    {"id": "u1", "name": "Rina Hartono", "email": "rina@cyberblitz.co.id", "role": "hrd", "position": "HRD Manager", "department": "Human Resources", "skills": ["Manajemen SDM", "Rekrutmen", "KPI"], "avatar": "RH"},
    {"id": "u2", "name": "Andi Pratama", "email": "andi@cyberblitz.co.id", "role": "karyawan", "position": "Senior Frontend Developer", "department": "Engineering", "skills": ["React", "TypeScript", "Next.js"], "is_team_lead": True, "lead_project_id": "p1", "avatar": "AP"},
    {"id": "u3", "name": "Siti Nurhaliza", "email": "siti@cyberblitz.co.id", "role": "karyawan", "position": "Backend Developer", "department": "Engineering", "skills": ["Python", "FastAPI", "PostgreSQL"], "avatar": "SN"},
    {"id": "u4", "name": "Budi Santoso", "email": "budi@cyberblitz.co.id", "role": "karyawan", "position": "QA Engineer", "department": "Quality Assurance", "skills": ["Selenium", "Katalon", "Jest"], "avatar": "BS"},
    {"id": "u5", "name": "Dewi Lestari", "email": "dewi@cyberblitz.co.id", "role": "karyawan", "position": "Fullstack Developer", "department": "Engineering", "skills": ["React", "Node.js", "MongoDB"], "is_team_lead": True, "lead_project_id": "p2", "avatar": "DL"},
    {"id": "u6", "name": "Fajar Rahman", "email": "fajar@cyberblitz.co.id", "role": "karyawan", "position": "Frontend Developer", "department": "Engineering", "skills": ["Vue.js", "Nuxt", "CSS"], "avatar": "FR"},
    {"id": "u7", "name": "Gita Purnama", "email": "gita@cyberblitz.co.id", "role": "karyawan", "position": "UI/UX Designer", "department": "Design", "skills": ["Figma", "Adobe XD"], "avatar": "GP"},
    {"id": "u8", "name": "Hendra Wijaya", "email": "hendra@cyberblitz.co.id", "role": "karyawan", "position": "DevOps Engineer", "department": "Infrastructure", "skills": ["AWS", "Kubernetes", "CI/CD"], "avatar": "HW"},
    {"id": "u9", "name": "Irfan Hakim", "email": "irfan@cyberblitz.co.id", "role": "karyawan", "position": "Backend Developer", "department": "Engineering", "skills": ["Go", "gRPC", "Redis"], "avatar": "IH"},
    {"id": "u10", "name": "Super Admin", "email": "admin@cyberblitz.co.id", "role": "super_admin", "position": "System Administrator", "department": "IT", "skills": ["System Config", "GPS Management"], "avatar": "SA"},
]

DEMO_CREDENTIALS = {
    "rina@cyberblitz.co.id": "hrd123",
    "andi@cyberblitz.co.id": "karyawan123",
    "admin@cyberblitz.co.id": "admin123",
    "siti@cyberblitz.co.id": "karyawan123",
    "budi@cyberblitz.co.id": "karyawan123",
    "dewi@cyberblitz.co.id": "karyawan123",
    "fajar@cyberblitz.co.id": "karyawan123",
    "gita@cyberblitz.co.id": "karyawan123",
    "hendra@cyberblitz.co.id": "karyawan123",
    "irfan@cyberblitz.co.id": "karyawan123",
}

MOCK_GEOFENCES = [
    {"id": "g1", "name": "PT Cyber Blitz Nusantara - HQ", "latitude": -6.2088, "longitude": 106.8456, "radius_meters": 200, "is_active": True},
    {"id": "g2", "name": "PT Cyber Blitz - Cabang BSD", "latitude": -6.3002, "longitude": 106.6521, "radius_meters": 150, "is_active": True},
]

MOCK_BURNOUT_ALERTS = [
    {"user_id": "u5", "user_name": "Dewi Lestari", "overtime_ratio": 1.4, "double_job_count": 2, "risk_level": "high", "recommended_action": "Wajib cuti 2 hari dalam Sprint berikutnya"},
    {"user_id": "u2", "user_name": "Andi Pratama", "overtime_ratio": 1.2, "double_job_count": 1, "risk_level": "medium", "recommended_action": "Pantau beban kerja, kurangi Double Job jika memungkinkan"},
]

# ============================================================
# Helper Functions
# ============================================================

def categorize_time(check_in_time: str) -> tuple:
    """Categorize check-in time into attendance categories."""
    hours, minutes = map(int, check_in_time.split(':'))
    total_minutes = hours * 60 + minutes
    
    if total_minutes < 480:  # Before 08:00
        return ("excellent", False, "Excellent - Hadir sebelum jam 08:00")
    elif total_minutes < 510:  # 08:00 - 08:30
        return ("normal", False, "Normal - Hadir tepat waktu (08:00-08:30)")
    elif total_minutes < 540:  # 08:30 - 09:00
        return ("bad", True, "Bad - Terlambat (08:30-09:00), wajib isi alasan")
    else:  # After 09:00
        return ("danger", True, "Danger - Terlambat parah (>09:00), wajib isi alasan")

def recommend_sdlc(deadline_str: str) -> dict:
    """Recommend SDLC methodology based on deadline."""
    deadline = datetime.strptime(deadline_str, "%Y-%m-%d")
    days_remaining = (deadline - datetime.now()).days
    
    if days_remaining > 30:
        return {"recommended": "scrum", "reason": f"Proyek panjang ({days_remaining} hari tersisa). Scrum direkomendasikan untuk iterasi terstruktur."}
    else:
        return {"recommended": "kanban", "reason": f"Proyek singkat ({days_remaining} hari tersisa). Kanban direkomendasikan untuk aliran kontinu."}

def check_geofence(lat: float, lng: float, geofence_id: str = "g1") -> dict:
    """Check if coordinates are within geofence."""
    import math
    
    geofence = next((g for g in MOCK_GEOFENCES if g["id"] == geofence_id), MOCK_GEOFENCES[0])
    
    # Haversine formula
    R = 6371000  # Earth radius in meters
    lat1, lon1 = math.radians(geofence["latitude"]), math.radians(geofence["longitude"])
    lat2, lon2 = math.radians(lat), math.radians(lng)
    
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    distance = R * c
    
    return {
        "is_within": distance <= geofence["radius_meters"],
        "distance_meters": round(distance, 2),
        "geofence_name": geofence["name"],
        "radius_meters": geofence["radius_meters"],
    }

# ============================================================
# API Endpoints
# ============================================================

@app.get("/")
def root():
    return {
        "service": "HRIS PT Cyber Blitz Nusantara API",
        "version": "2.1.0",
        "status": "running",
        "docs": "/docs"
    }

# --- Auth ---
@app.post("/api/auth/login", response_model=LoginResponse)
def login(request: LoginRequest):
    """Authenticate user with email and password."""
    password = DEMO_CREDENTIALS.get(request.email)
    if password != request.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = next((u for u in MOCK_USERS if u["email"] == request.email), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return LoginResponse(
        success=True,
        user=user,
        token=f"mock-token-{user['id']}",
        message="Login berhasil"
    )

# --- Users ---
@app.get("/api/users", response_model=List[UserResponse])
def get_users(role: Optional[UserRole] = None):
    """Get all users, optionally filtered by role."""
    users = MOCK_USERS
    if role:
        users = [u for u in users if u["role"] == role]
    return users

@app.get("/api/users/{user_id}", response_model=UserResponse)
def get_user(user_id: str):
    """Get a specific user by ID."""
    user = next((u for u in MOCK_USERS if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# --- Attendance ---
@app.post("/api/attendance/categorize", response_model=CategorizeTimeResponse)
def categorize_attendance(request: CategorizeTimeRequest):
    """Categorize a check-in time."""
    category, requires_reason, description = categorize_time(request.check_in_time)
    return CategorizeTimeResponse(
        category=category,
        requires_reason=requires_reason,
        description=description
    )

@app.post("/api/attendance/checkin", response_model=AttendanceResponse)
def check_in(request: AttendanceCheckIn):
    """Process attendance check-in."""
    now = datetime.now()
    check_in_time = now.strftime("%H:%M")
    category, requires_reason, description = categorize_time(check_in_time)
    
    if requires_reason and not request.late_reason:
        raise HTTPException(status_code=400, detail="Alasan keterlambatan wajib diisi untuk kategori Bad/Danger")
    
    geofence_result = None
    if request.work_mode == "wfo" and request.latitude and request.longitude:
        geofence_result = check_geofence(request.latitude, request.longitude)
        if not geofence_result["is_within"]:
            raise HTTPException(status_code=400, detail="Anda berada di luar area geofence kantor")
    
    user = next((u for u in MOCK_USERS if u["id"] == request.user_id), None)
    
    return AttendanceResponse(
        id=f"a-{now.timestamp()}",
        user_id=request.user_id,
        user_name=user["name"] if user else None,
        date=now.strftime("%Y-%m-%d"),
        check_in=check_in_time,
        category=category,
        work_mode=request.work_mode,
        latitude=request.latitude,
        longitude=request.longitude,
        is_within_geofence=geofence_result["is_within"] if geofence_result else None,
        late_reason=request.late_reason,
    )

# --- Geofence ---
@app.get("/api/geofence", response_model=List[GeofenceConfig])
def get_geofences():
    """Get all geofence configurations."""
    return MOCK_GEOFENCES

@app.put("/api/geofence/{geofence_id}", response_model=GeofenceConfig)
def update_geofence(geofence_id: str, update: GeofenceUpdate):
    """Update a geofence configuration."""
    geofence = next((g for g in MOCK_GEOFENCES if g["id"] == geofence_id), None)
    if not geofence:
        raise HTTPException(status_code=404, detail="Geofence not found")
    
    if update.name is not None:
        geofence["name"] = update.name
    if update.latitude is not None:
        geofence["latitude"] = update.latitude
    if update.longitude is not None:
        geofence["longitude"] = update.longitude
    if update.radius_meters is not None:
        geofence["radius_meters"] = update.radius_meters
    if update.is_active is not None:
        geofence["is_active"] = update.is_active
    
    return geofence

@app.post("/api/geofence/validate")
def validate_geofence(latitude: float, longitude: float, geofence_id: str = "g1"):
    """Validate if coordinates are within a geofence."""
    return check_geofence(latitude, longitude, geofence_id)

# --- SDLC Recommendation ---
@app.post("/api/sdlc/recommend", response_model=SDLCRecommendation)
def recommend_sdlc_methodology(deadline: str = Query(..., description="Deadline in YYYY-MM-DD format")):
    """Get SDLC methodology recommendation based on deadline."""
    result = recommend_sdlc(deadline)
    return SDLCRecommendation(
        deadline=deadline,
        recommended=result["recommended"],
        reason=result["reason"]
    )

# --- Burnout Alerts ---
@app.get("/api/burnout-alerts", response_model=List[BurnoutAlertResponse])
def get_burnout_alerts():
    """Get burnout risk alerts for all employees."""
    return MOCK_BURNOUT_ALERTS

# --- KPI ---
@app.get("/api/kpi", response_model=List[KPIResponse])
def get_kpi_records(user_id: Optional[str] = None):
    """Get KPI records, optionally filtered by user."""
    records = [
        {"id": "k1", "user_id": "u2", "user_name": "Andi Pratama", "period": "2025-Q1", "quality_score": 92, "delivery_score": 88, "collaboration_score": 85, "attendance_score": 95, "double_job_bonus": 5, "total_score": 91, "completion_rate": 88, "burnout_index": 35, "carryover_count": 1, "bug_count": 2},
        {"id": "k2", "user_id": "u3", "user_name": "Siti Nurhaliza", "period": "2025-Q1", "quality_score": 95, "delivery_score": 90, "collaboration_score": 80, "attendance_score": 85, "double_job_bonus": 0, "total_score": 87.5, "completion_rate": 90, "burnout_index": 25, "carryover_count": 0, "bug_count": 1},
        {"id": "k3", "user_id": "u4", "user_name": "Budi Santoso", "period": "2025-Q1", "quality_score": 98, "delivery_score": 92, "collaboration_score": 90, "attendance_score": 70, "double_job_bonus": 0, "total_score": 87.5, "completion_rate": 92, "burnout_index": 20, "carryover_count": 0, "bug_count": 0},
        {"id": "k4", "user_id": "u5", "user_name": "Dewi Lestari", "period": "2025-Q1", "quality_score": 88, "delivery_score": 85, "collaboration_score": 92, "attendance_score": 80, "double_job_bonus": 8, "total_score": 88.25, "completion_rate": 85, "burnout_index": 55, "carryover_count": 2, "bug_count": 3},
        {"id": "k5", "user_id": "u6", "user_name": "Fajar Rahman", "period": "2025-Q1", "quality_score": 82, "delivery_score": 78, "collaboration_score": 88, "attendance_score": 90, "double_job_bonus": 3, "total_score": 82.75, "completion_rate": 78, "burnout_index": 15, "carryover_count": 0, "bug_count": 4},
        {"id": "k6", "user_id": "u8", "user_name": "Hendra Wijaya", "period": "2025-Q1", "quality_score": 90, "delivery_score": 86, "collaboration_score": 75, "attendance_score": 95, "double_job_bonus": 0, "total_score": 86.5, "completion_rate": 86, "burnout_index": 30, "carryover_count": 0, "bug_count": 1},
        {"id": "k7", "user_id": "u9", "user_name": "Irfan Hakim", "period": "2025-Q1", "quality_score": 94, "delivery_score": 91, "collaboration_score": 82, "attendance_score": 88, "double_job_bonus": 0, "total_score": 88.75, "completion_rate": 91, "burnout_index": 28, "carryover_count": 0, "bug_count": 1},
    ]
    if user_id:
        records = [r for r in records if r["user_id"] == user_id]
    return records

# --- Health Check ---
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
