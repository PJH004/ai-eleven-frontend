$url = "https://repo.huaweicloud.com/apache/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
$outputPath = "maven.zip"
$extractPath = "$PWD\maven"
$mavenPath = "$extractPath\apache-maven-3.9.6"

Write-Host "Downloading Maven..."
$client = New-Object System.Net.WebClient
$client.DownloadFile($url, $outputPath)

Write-Host "Extracting Maven..."
New-Item -Path $extractPath -ItemType Directory -Force | Out-Null
Expand-Archive -Path $outputPath -DestinationPath $extractPath -Force

Write-Host "Maven installed to: $mavenPath"
Write-Host "To use Maven, run: $mavenPath\bin\mvn.cmd"