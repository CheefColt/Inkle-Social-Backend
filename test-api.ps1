# Quick API Test Script for Inkle Social

Write-Host "`n🧪 Testing Inkle Social API..." -ForegroundColor Cyan
Write-Host "=" * 50

# Test Health Endpoint
Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/health" -Method GET
    Write-Host "✅ Health Check:" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "❌ Health Check Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Login
Write-Host "`n2. Testing Login (Owner Account)..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "owner@inklesocial.com"
        password = "owner123"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json"
    
    Write-Host "✅ Login Successful!" -ForegroundColor Green
    Write-Host "User: $($loginResponse.data.user.username)" -ForegroundColor Cyan
    Write-Host "Role: $($loginResponse.data.user.role)" -ForegroundColor Cyan
    
    $token = $loginResponse.data.accessToken
    Write-Host "`nAccess Token (first 50 chars): $($token.Substring(0, [Math]::Min(50, $token.Length)))..." -ForegroundColor Gray

    # Test Get Activity Feed
    Write-Host "`n3. Testing Activity Feed..." -ForegroundColor Yellow
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    
    $activities = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/activities?page=1&limit=5" `
        -Method GET `
        -Headers $headers
    
    Write-Host "✅ Activity Feed Retrieved!" -ForegroundColor Green
    Write-Host "Total Activities: $($activities.data.pagination.total)" -ForegroundColor Cyan
    
    if ($activities.data.activities.Count -gt 0) {
        Write-Host "`nRecent Activities:" -ForegroundColor White
        foreach ($activity in $activities.data.activities | Select-Object -First 3) {
            Write-Host "  - [$($activity.type)] $($activity.description)" -ForegroundColor Gray
        }
    }

    # Test Get Profile
    Write-Host "`n4. Testing Get Profile..." -ForegroundColor Yellow
    $profile = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/users/me" `
        -Method GET `
        -Headers $headers
    
    Write-Host "✅ Profile Retrieved!" -ForegroundColor Green
    Write-Host "Username: $($profile.data.username)" -ForegroundColor Cyan
    Write-Host "Email: $($profile.data.email)" -ForegroundColor Cyan
    Write-Host "Followers: $($profile.data._count.followers)" -ForegroundColor Cyan
    Write-Host "Following: $($profile.data._count.following)" -ForegroundColor Cyan
    Write-Host "Posts: $($profile.data._count.posts)" -ForegroundColor Cyan

} catch {
    Write-Host "❌ Request Failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "Error Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}

Write-Host "`n" + "=" * 50
Write-Host "✅ API Testing Complete!" -ForegroundColor Green
Write-Host "Load all collections from ./postman/ folder for full API testing`n" -ForegroundColor Yellow
Write-Host ""
