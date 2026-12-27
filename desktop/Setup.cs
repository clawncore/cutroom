using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Threading;
using Microsoft.Win32;
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]
class Setup {
 static string home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Cutroom");
 const string reg=@"Software\Microsoft\Windows\CurrentVersion\Uninstall\CutroomDirector";
 static string exe {get{return Path.Combine(home,"Cutroom.exe");}}
 static string desktop=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),"Cutroom Director.lnk");
 static string menu=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs),"Cutroom Director.lnk");
 static void Link(string name){
 dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
 dynamic link=shell.CreateShortcut(name);link.TargetPath=exe;link.WorkingDirectory=home;link.IconLocation=exe+",0";link.Save();
 }
 static void Check(){
 Mutex m;if(Mutex.TryOpenExisting(@"Local\CutroomDirectorDesktop",out m)){m.Dispose();throw new Exception("Close Cutroom before continuing.");}
 }
 static void Uninstall(){
 Check();
 if(MessageBox.Show("Remove Cutroom? Your projects, library and settings will stay on this computer.","Cutroom",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 foreach(string file in File.ReadAllLines(Path.Combine(home,"installed.txt"))){
 string path=Path.GetFullPath(Path.Combine(home,file));
 if(path.StartsWith(home+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)&&path!=Application.ExecutablePath&&File.Exists(path))File.Delete(path);
 }
 File.Delete(desktop);File.Delete(menu);Registry.CurrentUser.DeleteSubKeyTree(reg,false);
 MessageBox.Show("Cutroom was removed. Your local data remains in "+home);
 }
 static void Install(bool test,ProgressBar bar){
 Check();Directory.CreateDirectory(home);
 using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip"))
 using(var zip=new ZipArchive(stream,ZipArchiveMode.Read))
 using(var manifest=new StreamWriter(Path.Combine(home,"installed.txt"))){
 int i=0;
 foreach(var entry in zip.Entries){
 string path=Path.GetFullPath(Path.Combine(home,entry.FullName));
 if(!path.StartsWith(home+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new Exception("Invalid package path.");
 Directory.CreateDirectory(Path.GetDirectoryName(path));
 entry.ExtractToFile(path,true);manifest.WriteLine(entry.FullName);
 if(++i%75==0){bar.Value=i*100/zip.Entries.Count;Application.DoEvents();}
 }
 }
 Directory.CreateDirectory(Path.Combine(home,@"studio\jobs"));
 if(test)return;
 Link(menu);Link(desktop);
 using(var key=Registry.CurrentUser.CreateSubKey(reg)){
 key.SetValue("DisplayName","Cutroom Director");key.SetValue("DisplayIcon",exe);
 key.SetValue("DisplayVersion","1.1.0");key.SetValue("InstallLocation",home);
 key.SetValue("UninstallString","\""+Path.Combine(home,"Uninstall.exe")+"\"");}
 }
 [STAThread]static int Main(string[] args){
 Application.EnableVisualStyles();
 bool test=args.Length==2&&args[0]=="--test-install";
 try{
 if(Path.GetFileName(Application.ExecutablePath).Equals("Uninstall.exe",StringComparison.OrdinalIgnoreCase)){Uninstall();return 0;}
 if(test)home=Path.GetFullPath(args[1]);
 if(!test&&MessageBox.Show("Install Cutroom Director 1.1.0 for this Windows account?\n\n"+home+"\n\nIncludes 104 template presets, 120 effects, Manual Studio, Batch Studio, Reference Lab and local rendering. Allow 2 GB for installation plus space for projects. Requires Microsoft Edge WebView2 Runtime.","Cutroom Setup",MessageBoxButtons.OKCancel)!=DialogResult.OK)return 0;
 using(var box=new Form(){Text="Installing Cutroom Director",Width=450,Height=102,ControlBox=false,StartPosition=FormStartPosition.CenterScreen})
 using(var bar=new ProgressBar(){Dock=DockStyle.Fill}){
 box.Controls.Add(bar);if(!test)box.Show();Install(test,bar);
 }
 if(!test&&MessageBox.Show("Cutroom is installed. Open it now?","Cutroom Setup",MessageBoxButtons.YesNo)==DialogResult.Yes)Process.Start(exe);
 return 0;
 }catch(Exception e){if(test)File.WriteAllText(Path.Combine(Path.GetDirectoryName(Application.ExecutablePath),"setup-error.txt"),e.ToString());else MessageBox.Show(e.Message,"Cutroom Setup");return 1;}
 }
}
