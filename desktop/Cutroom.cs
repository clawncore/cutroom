using System;
using System.IO;
using System.Net;
using System.Threading;
using System.Diagnostics;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

[assembly: System.Reflection.AssemblyVersion("1.1.0.0")]
[assembly: System.Reflection.AssemblyFileVersion("1.1.0.0")]
class Cutroom:Form {
 const string url="http://127.0.0.1:14319";
 string root=AppDomain.CurrentDomain.BaseDirectory;
 Process server;
 WebView2 view=new WebView2();
 bool test,ready;
 string profile;
 public Cutroom(bool check) {
 test=check;Text="Cutroom Director";Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 Width=1320;Height=900;WindowState=FormWindowState.Maximized;BackColor=System.Drawing.Color.FromArgb(16,16,19);
 view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=BackColor;Controls.Add(view);
 if(test){ShowInTaskbar=false;Opacity=0;WindowState=FormWindowState.Minimized;}
 Shown+=Start;
 FormClosing+=(s,e)=>{
 if(!test&&ready&&server!=null&&!server.HasExited){
 try{var r=WebRequest.Create(url+"/desktop-status");r.Timeout=1500;r.Proxy=null;
 using(var sr=new StreamReader(r.GetResponse().GetResponseStream())){
 if(sr.ReadToEnd().Contains("true")){e.Cancel=true;MessageBox.Show("Please wait until the current import or export finishes.");}
 }}catch{}
 }};
 }
 void Finish(string result){
 if(test)File.WriteAllText(Path.Combine(root,"smoke.txt"),result);
 else MessageBox.Show(result,Text);
 Close();
 }
 async void Start(object sender,EventArgs e){
 try{
 var info=new ProcessStartInfo(Path.Combine(root,"node.exe"),"server.cjs"){
 WorkingDirectory=Path.Combine(root,"studio"),UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,RedirectStandardError=true
 };
 info.EnvironmentVariables["CUTROOM_DESKTOP"]="1";
 info.EnvironmentVariables["PATH"]=root+";"+Environment.GetEnvironmentVariable("PATH");
 server=Process.Start(info);server.BeginErrorReadLine();
 var line=await server.StandardOutput.ReadLineAsync();
 if(line!=url)throw new Exception("Could not start the local editor. Check that port 14319 is available.");
 
 profile=Path.Combine(root,"UserProfile");
 var env=await CoreWebView2Environment.CreateAsync(null,profile);
 await view.EnsureCoreWebView2Async(env);
 view.CoreWebView2.Settings.AreDevToolsEnabled=false;
 view.CoreWebView2.NavigationStarting+=(o,a)=>{if(!a.Uri.StartsWith(url+"/"))a.Cancel=true;};
 view.CoreWebView2.NewWindowRequested+=(o,a)=>{
 a.Handled=true;
 if(a.Uri.StartsWith(url+"/")){view.CoreWebView2.Navigate(a.Uri);return;}
 Uri u;if(Uri.TryCreate(a.Uri,UriKind.Absolute,out u)&&u.Scheme=="https")Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});
 };
 view.CoreWebView2.DownloadStarting+=(o,a)=>{using(var dialog=new SaveFileDialog()){
 dialog.FileName=Path.GetFileName(a.ResultFilePath);dialog.InitialDirectory=Environment.GetFolderPath(Environment.SpecialFolder.MyVideos);
 if(dialog.ShowDialog(this)==DialogResult.OK)a.ResultFilePath=dialog.FileName;else a.Cancel=true;
 }};
 view.NavigationCompleted+=async(o,a)=>{
 ready=true;
 if(test){
 await System.Threading.Tasks.Task.Delay(1500);
 Finish(await view.ExecuteScriptAsync("JSON.stringify([document.title,document.querySelectorAll('#preset option').length,document.getElementById('empty').hidden])"));
 }};
 view.Source=new Uri(url+"/");
 }catch(Exception ex){Finish(ex.Message+"\nInstall Microsoft Edge WebView2 Runtime if missing.");}
 }
 void Stop(){if(server!=null&&!server.HasExited){server.Kill();server.WaitForExit(3000);}}
 [STAThread]static void Main(string[] args){
 bool taken;
 using(var mutex=new Mutex(true,"Local\\CutroomDirectorDesktop",out taken)){
 if(!taken){MessageBox.Show("Cutroom is already open.");return;}
 Application.EnableVisualStyles();
 var app=new Cutroom(args.Length>0&&args[0]=="--smoke");
 try{Application.Run(app);}finally{app.Stop();}
 }}
}

