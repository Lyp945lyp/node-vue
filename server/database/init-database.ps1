# 用于在PowerShell中初始化数据库的脚本

$mysqlUser = "root"
$scriptPath = "ecommerce_init.sql"

# 检查MySQL命令是否可用
try {
    Get-Command mysql -ErrorAction Stop > $null
} catch {
    Write-Host "❌ 错误：未找到MySQL命令。请确保MySQL已安装并添加到系统环境变量。" -ForegroundColor Red
    Read-Host -Prompt "按Enter键退出"
    exit 1
}

# 检查SQL脚本文件是否存在
if (-not (Test-Path -Path $scriptPath -PathType Leaf)) {
    Write-Host "❌ 错误：在当前目录下未找到SQL脚本文件 '$scriptPath'" -ForegroundColor Red
    Read-Host -Prompt "按Enter键退出"
    exit 1
}

# 提示用户输入MySQL密码（密码不会明文显示）
$mysqlPass = Read-Host -Prompt "请输入MySQL root用户密码" -AsSecureString

# 将安全字符串转换为普通字符串
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($mysqlPass)
$mysqlPassPlain = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)

# 使用MySQL命令执行SQL脚本
Write-Host "正在执行数据库初始化脚本..."

try {
    # 简化执行方式，直接使用mysql命令执行SQL文件
    mysql -u $mysqlUser -p$mysqlPassPlain -e "source $scriptPath"
    
    # 检查命令执行结果
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ 数据库初始化成功！" -ForegroundColor Green
    } else {
        throw "MySQL命令执行失败，退出代码：$LASTEXITCODE"
    }
} catch {
    Write-Host "`n❌ 数据库初始化失败：" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "`n请检查以下事项：" -ForegroundColor Yellow
    Write-Host "1. MySQL服务是否已启动"
    Write-Host "2. 输入的密码是否正确"
    Write-Host "3. 当前目录下是否存在init.sql文件"
} finally {
    # 清理变量以保护密码
    Remove-Variable -Name mysqlPass, mysqlPassPlain, bstr -ErrorAction SilentlyContinue
    [GC]::Collect()
}

Read-Host -Prompt "按Enter键退出"