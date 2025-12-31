# Download face-api.js models from GitHub
$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master"
$modelsPath = "public\models"

# Create model directories
New-Item -ItemType Directory -Force -Path "$modelsPath\tiny_face_detector" | Out-Null
New-Item -ItemType Directory -Force -Path "$modelsPath\face_landmark_68" | Out-Null
New-Item -ItemType Directory -Force -Path "$modelsPath\face_recognition" | Out-Null

Write-Host "Downloading TinyFaceDetector models..." -ForegroundColor Cyan
Invoke-WebRequest -Uri "$baseUrl/tiny_face_detector/tiny_face_detector_model-weights_manifest.json" -OutFile "$modelsPath\tiny_face_detector\tiny_face_detector_model-weights_manifest.json"
Invoke-WebRequest -Uri "$baseUrl/tiny_face_detector/tiny_face_detector_model-shard1" -OutFile "$modelsPath\tiny_face_detector\tiny_face_detector_model-shard1"

Write-Host "Downloading FaceLandmark68 models..." -ForegroundColor Cyan
Invoke-WebRequest -Uri "$baseUrl/face_landmark_68/face_landmark_68_model-weights_manifest.json" -OutFile "$modelsPath\face_landmark_68\face_landmark_68_model-weights_manifest.json"
Invoke-WebRequest -Uri "$baseUrl/face_landmark_68/face_landmark_68_model-shard1" -OutFile "$modelsPath\face_landmark_68\face_landmark_68_model-shard1"

Write-Host "Downloading FaceRecognition models..." -ForegroundColor Cyan
Invoke-WebRequest -Uri "$baseUrl/face_recognition/face_recognition_model-weights_manifest.json" -OutFile "$modelsPath\face_recognition\face_recognition_model-weights_manifest.json"
Invoke-WebRequest -Uri "$baseUrl/face_recognition/face_recognition_model-shard1" -OutFile "$modelsPath\face_recognition\face_recognition_model-shard1"
Invoke-WebRequest -Uri "$baseUrl/face_recognition/face_recognition_model-shard2" -OutFile "$modelsPath\face_recognition\face_recognition_model-shard2"

Write-Host "All models downloaded successfully!" -ForegroundColor Green
Write-Host "Total size: " -NoNewline
$totalSize = (Get-ChildItem -Path $modelsPath -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host ("{0:N2} MB" -f $totalSize) -ForegroundColor Yellow
