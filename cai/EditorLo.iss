; Bộ cài Dựng Đi — biên dịch bằng DONG-GOI-APP.ps1 (ISCC /DBan= /DNguon= /DRa=)
#define Ten "Dựng Đi"
[Setup]
AppId={{6B3E1C52-4E0B-4F7E-9B7A-ED170210B0D5}
AppName={#Ten}
AppVersion={#Ban}
AppPublisher=Dựng Đi
DefaultDirName={%USERPROFILE}\EditorLo
DisableDirPage=auto
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir={#Ra}
OutputBaseFilename=EditorLo-Setup-{#Ban}
SetupIconFile=EditorLo.ico
UninstallDisplayIcon={app}\EditorLo.ico
Compression=lzma2/max
SolidCompression=yes
LZMANumBlockThreads=2
DiskSpanning=no
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes
; app mở từ trang cuối bộ cài thừa hưởng lớp chặn này, không đi qua được thư mục liên kết: lỗi "Làm clip bản đồ", "13 giọng Việt" 22/12/2026
RedirectionGuard=no

[Languages]
Name: "vi"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktop"; Description: "Tạo biểu tượng trên Desktop"

[Files]
Source: "{#Nguon}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{userprograms}\{#Ten}"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\EditorLo.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\EditorLo.ico"
Name: "{userdesktop}\{#Ten}"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\EditorLo.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\EditorLo.ico"; Tasks: desktop
Name: "{app}\{#Ten}"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\EditorLo.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\EditorLo.ico"

[Run]
Filename: "{sys}\wscript.exe"; Parameters: """{app}\EditorLo.vbs"""; Description: "Mở {#Ten}"; Flags: postinstall nowait skipifsilent

[UninstallDelete]
Type: files; Name: "{app}\{#Ten}.lnk"
Type: filesandordirs; Name: "{app}\_runtime"
Type: filesandordirs; Name: "{app}\_may"
Type: filesandordirs; Name: "{app}\edit-bds"
Type: filesandordirs; Name: "{app}\edit-bds-map-test"
Type: filesandordirs; Name: "{app}\edit-bds-ban-do\edit-bds-ban-do"

[InstallDelete]
Type: files; Name: "{userdesktop}\Editor Lỏ.lnk"
Type: files; Name: "{userprograms}\Editor Lỏ.lnk"
