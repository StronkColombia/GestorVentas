$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$api=Join-Path $PSScriptRoot 'Api_GestorGestor/AdminGestor.Api'
$company='b16bb5ec-14b3-41ec-a287-dd8e5ade861e'
if (!(Test-NetConnection 127.0.0.1 -Port 3306 -InformationLevel Quiet)){throw 'MySQL compartido 3306 apagado'}
foreach($port in 5184,5202){
 if(Test-NetConnection 127.0.0.1 -Port $port -InformationLevel Quiet){throw "Puerto $port ocupado. Revisar PRUEBAS_LT.md"}
}
Push-Location $api
try {dotnet build --no-restore -m:1 -v:q}
finally {Pop-Location}
if($LASTEXITCODE){throw 'Error de compilación'}
$secret=Read-Host 'Clave MySQL de gestorventas (3306)' -AsSecureString
$cs=New-Object System.Data.Common.DbConnectionStringBuilder
$cs.ConnectionString='Server=127.0.0.1;Port=3306;Database=gestorventas;User ID=root;SslMode=Disabled'
$cs['Password']=[Net.NetworkCredential]::new('', $secret).Password
$env:ConnectionStrings__MySql=$cs.ConnectionString
$cs.Clear()
$secret.Dispose()
$env:Database__Migrate='false'
$env:ASPNETCORE_URLS='http://127.0.0.1:5202'
$env:ADMIN_API_URL=$env:ASPNETCORE_URLS
$env:Jwt__Key=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')))
$env:Provisioning__Key=[guid]::NewGuid().ToString('N')
[Environment]::SetEnvironmentVariable("PublicShops__${company}__WhatsApp",'573176110034')
try{
 $process=Start-Process dotnet.exe -WorkingDirectory $api -ArgumentList 'bin/Debug/net10.0/AdminGestor.Api.dll' -WindowStyle Hidden -PassThru
 Remove-Item Env:ConnectionStrings__MySql,Env:Jwt__Key,Env:Provisioning__Key
 $env:VITE_LT_EMPRESA=$company
 $env:GESTOR_DEBUG='1'
 $env:GESTOR_DEMO='0'
 Set-Location Frontend
 node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5184 --strictPort
}finally{if($process -and !$process.HasExited){Stop-Process -InputObject $process}}
