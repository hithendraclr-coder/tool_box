const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const modal = $("#modalBackdrop"), content = $("#toolContent");
let activeTool = null, activeCategory = "All", toastTimer;

$("#year").textContent = new Date().getFullYear();
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function activity(name){ /* Static GitHub Pages version: no backend request required. */ }
function field(label,id,type="number",placeholder="",extra=""){return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}" ${extra}></div>`}
function selectField(label,id,options){return `<div class="field"><label for="${id}">${label}</label><select id="${id}">${options.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join("")}</select></div>`}
function button(label="Calculate",id="runTool"){return `<button class="action-btn" id="${id}">${label}</button>`}
function result(id="toolResult"){return `<div id="${id}" aria-live="polite"></div>`}
function showTool(card){
  activeTool=card.dataset.tool;
  $("#modalTitle").textContent=card.dataset.name;$("#modalDescription").textContent=card.dataset.desc;
  $("#modalIcon").textContent=card.dataset.icon;$("#modalCategory").textContent=card.dataset.category.toUpperCase();
  content.innerHTML=toolMarkup(activeTool);modal.hidden=false;document.body.style.overflow="hidden";
  activity(card.dataset.name);
  const run=$("#runTool");if(run)run.addEventListener("click",()=>runTool(activeTool));
  const copy=$("#copyResult");if(copy)copy.addEventListener("click",copyOutput);
  if(activeTool==="word")$("#wordText").addEventListener("input",countWords);
  if(activeTool==="image")$("#imageFile").addEventListener("change",loadImage);
  if(activeTool==="temperature"||activeTool==="length"){$("#convertFrom").addEventListener("change",()=>runTool(activeTool));$("#convertTo").addEventListener("change",()=>runTool(activeTool));}
  if(activeTool==="notes"){ $("#quickNotes").value=localStorage.getItem("toolbox-quick-notes")||""; $("#saveNotes").onclick=()=>{localStorage.setItem("toolbox-quick-notes",$("#quickNotes").value);$("#notesStatus").textContent="Saved on this device.";}; $("#clearNotes").onclick=()=>{localStorage.removeItem("toolbox-quick-notes");$("#quickNotes").value="";$("#notesStatus").textContent="Note cleared.";};}
}
function toolMarkup(tool){
 const out=result();
 switch(tool){
 case "age":return `<div class="form-row">${field("Date of birth","birthDate","date")}${field("Calculate age on","ageDate","date")}</div>${button()}${out}`;
 case "percentage":return `<div class="form-row">${field("Your marks / value","pValue","number","e.g. 450")}${field("Total marks / value","pTotal","number","e.g. 500")}</div>${button("Calculate percentage")}${out}`;
 case "bmi":return `<div class="form-row">${field("Weight (kg)","weight","number","e.g. 65")}${field("Height (cm)","height","number","e.g. 170")}</div>${button("Calculate BMI")}${out}<p class="hint">BMI is a general screening measure, not a medical diagnosis.</p>`;
 case "gst":return `<div class="form-row">${field("Amount (₹)","gstAmount","number","1000")}${selectField("GST rate","gstRate",[["5","5%"],["12","12%"],["18","18%"],["28","28%"]])}</div>${selectField("Calculation","gstMode",[["add","Add GST"],["remove","Remove GST"]])}${button()}${out}`;
 case "word":return `<div class="field"><label for="wordText">Paste or type your text</label><textarea id="wordText" placeholder="Start typing or paste your content here..."></textarea></div><div class="result-grid" id="wordStats"><div class="stat"><strong>0</strong><span>Words</span></div><div class="stat"><strong>0</strong><span>Characters</span></div><div class="stat"><strong>0</strong><span>Sentences</span></div></div><div class="hint" id="readingTime">Estimated reading time: 0 min</div>`;
 case "case":return `<div class="field"><label for="caseText">Your text</label><textarea id="caseText" placeholder="Enter text to convert..."></textarea></div><div class="button-row"><button class="secondary-btn" data-case="upper">UPPERCASE</button><button class="secondary-btn" data-case="lower">lowercase</button><button class="secondary-btn" data-case="title">Title Case</button><button class="secondary-btn" data-case="sentence">Sentence case</button></div><div class="field"><label for="caseOutput">Converted text</label><textarea id="caseOutput" readonly placeholder="Your result appears here..."></textarea></div><button class="secondary-btn" id="copyResult">Copy converted text</button>`;
 case "length":return `<div class="form-row">${field("Value","lengthValue","number","Enter value")}<div class="field"><label>From</label><select id="convertFrom">${[["mm","Millimeter"],["cm","Centimeter"],["m","Meter"],["km","Kilometer"],["in","Inch"],["ft","Foot"],["mi","Mile"]].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join("")}</select></div></div>${selectField("To","convertTo",[["m","Meter"],["cm","Centimeter"],["mm","Millimeter"],["km","Kilometer"],["in","Inch"],["ft","Foot"],["mi","Mile"]])}${button("Convert")}${out}`;
 case "temperature":return `<div class="form-row">${field("Value","tempValue","number","Enter temperature")}${selectField("From","convertFrom",[["C","Celsius"],["F","Fahrenheit"],["K","Kelvin"]])}</div>${selectField("To","convertTo",[["F","Fahrenheit"],["C","Celsius"],["K","Kelvin"]])}${button("Convert")}${out}`;
 case "password":return `${field("Password length","passLength","number","16",'min="4" max="64" value="16"')}<div class="field"><label><input type="checkbox" id="passUpper" checked> Include uppercase letters</label><label><input type="checkbox" id="passLower" checked> Include lowercase letters</label><label><input type="checkbox" id="passNumbers" checked> Include numbers</label><label><input type="checkbox" id="passSymbols" checked> Include symbols</label></div>${button("Generate password")}${out}<button class="secondary-btn" id="copyResult">Copy password</button><p class="hint">Password is generated locally in your browser. Do not reuse passwords.</p>`;
 case "qr":return `<div class="field"><label for="qrText">Text or website URL</label><textarea id="qrText" placeholder="https://example.com"></textarea></div>${button("Generate QR code")}${out}`;
 case "image":return `<div class="field"><label for="imageFile">Choose an image (JPG, PNG or WebP)</label><input id="imageFile" type="file" accept="image/png,image/jpeg,image/webp"></div><div id="imageInfo" class="hint">Image processing happens locally in your browser.</div><div class="field"><label for="imageMaxWidth">Maximum width (pixels, 0 = keep original)</label><input id="imageMaxWidth" type="number" min="0" max="10000" value="1600"></div><div class="field"><label for="imageQuality">Output quality <span id="qualityValue">75%</span></label><div class="range-row"><input id="imageQuality" type="range" min="20" max="95" value="75"><span class="hint">Lower = smaller file</span></div></div><div class="field"><label for="imageFormat">Output format</label><select id="imageFormat"><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div><button class="action-btn" id="compressImage" disabled>Compress image</button>${out}`;
 case "tip":return `<div class="form-row">${field("Bill amount (₹)","billAmount","number","e.g. 1200")}${field("Tip (%)","tipPercent","number","10")}</div>${field("Number of people","people","number","2",'min="1" value="2"')}${button("Split bill")}${out}`;

 case "barcode":return `<div class="field"><label for="barcodeText">Barcode value (letters and numbers)</label><input id="barcodeText" type="text" maxlength="80" placeholder="e.g. TOOLBOX2026"></div>${button("Generate barcode")}${out}`;
 case "discount":return `<div class="form-row">${field("Original price (₹)","originalPrice","number","1000")}${field("Discount (%)","discountPercent","number","20")}</div>${button("Calculate discount")}${out}`;
 case "dateDiff":return `<div class="form-row">${field("Start date","dateStart","date")}${field("End date","dateEnd","date")}</div>${button("Calculate difference")}${out}`;
 case "random":return `<div class="form-row">${field("Minimum number","randomMin","number","1",'value="1"')}${field("Maximum number","randomMax","number","100",'value="100"')}</div>${button("Generate number")}${out}`;
 case "notes":return `<div class="field"><label for="quickNotes">Your private note</label><textarea id="quickNotes" placeholder="Write a reminder, idea or study note..."></textarea></div><div class="button-row"><button class="action-btn" id="saveNotes">Save note</button><button class="secondary-btn" id="clearNotes">Clear</button></div><p class="hint">Notes are saved only in this browser on this device. They are not synced to an account.</p><div id="notesStatus" class="hint"></div>`;
 default:return "";
 }
}
function showResult(html){$("#toolResult").innerHTML=html}
function num(id){return Number($("#"+id).value)}
function validPositive(...values){return values.every(v=>Number.isFinite(v)&&v>=0)}
function runTool(tool){
 try{
 switch(tool){
 case "age":{
 const birth=new Date($("#birthDate").value+"T00:00:00"),end=new Date($("#ageDate").value+"T00:00:00");
 if(!$("#birthDate").value||!$("#ageDate").value||isNaN(birth)||isNaN(end)||birth>end)throw Error("Enter valid dates. Birth date must be before the calculation date.");
 let y=end.getFullYear()-birth.getFullYear(),m=end.getMonth()-birth.getMonth(),d=end.getDate()-birth.getDate();
 if(d<0){m--;d+=new Date(end.getFullYear(),end.getMonth(),0).getDate()}if(m<0){y--;m+=12}
 showResult(`<div class="result"><strong>${y} years, ${m} months, ${d} days</strong>Your calculated age.</div>`);break}
 case "percentage":{
 const a=num("pValue"),b=num("pTotal");if(!validPositive(a,b)||b===0)throw Error("Enter valid numbers. Total must be greater than zero.");
 showResult(`<div class="result"><strong>${(a/b*100).toFixed(2)}%</strong>${a} out of ${b}</div>`);break}
 case "bmi":{
 const w=num("weight"),h=num("height")/100;if(!validPositive(w,h)||w===0||h===0)throw Error("Enter a valid weight and height.");
 const bmi=w/(h*h),label=bmi<18.5?"Below normal range":bmi<25?"Normal range":bmi<30?"Above normal range":"High BMI range";
 showResult(`<div class="result"><strong>${bmi.toFixed(1)} BMI</strong>${label}</div>`);break}
 case "gst":{
 const a=num("gstAmount"),r=num("gstRate")/100;if(!validPositive(a))throw Error("Enter a valid amount.");
 const base=$("#gstMode").value==="add"?a:a/(1+r),tax=$("#gstMode").value==="add"?a*r:a-base,total=base+tax;
 showResult(`<div class="result"><strong>₹${total.toFixed(2)}</strong>Base amount: ₹${base.toFixed(2)}<br>GST (${(r*100)}%): ₹${tax.toFixed(2)}</div>`);break}
 case "length":{
 const v=num("lengthValue");if(!Number.isFinite(v))throw Error("Enter a valid value.");
 const factors={mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048,mi:1609.344};
 const answer=v*factors[$("#convertFrom").value]/factors[$("#convertTo").value];
 showResult(`<div class="result"><strong>${Number(answer.toPrecision(9)).toLocaleString()}</strong>${$("#convertFrom").value} → ${$("#convertTo").value}</div>`);break}
 case "temperature":{
 const v=num("tempValue");if(!Number.isFinite(v))throw Error("Enter a valid temperature.");
 const from=$("#convertFrom").value,to=$("#convertTo").value;
 let c=from==="C"?v:from==="F"?(v-32)*5/9:v-273.15;
 let ans=to==="C"?c:to==="F"?c*9/5+32:c+273.15;
 showResult(`<div class="result"><strong>${ans.toFixed(2)} °${to}</strong>Converted temperature</div>`);break}
 case "password":{
 const len=Math.floor(num("passLength"));if(!Number.isInteger(len)||len<4||len>64)throw Error("Choose a password length from 4 to 64.");
 let sets=[];if($("#passUpper").checked)sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");if($("#passLower").checked)sets.push("abcdefghijkmnopqrstuvwxyz");if($("#passNumbers").checked)sets.push("23456789");if($("#passSymbols").checked)sets.push("!@#$%^&*()-_=+");
 if(!sets.length)throw Error("Select at least one character type.");
 const all=sets.join("");let chars=sets.map(s=>s[crypto.getRandomValues(new Uint32Array(1))[0]%s.length]);
 while(chars.length<len)chars.push(all[crypto.getRandomValues(new Uint32Array(1))[0]%all.length]);
 for(let i=chars.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[chars[i],chars[j]]=[chars[j],chars[i]]}
 showResult(`<div class="result"><strong style="font-size:17px;overflow-wrap:anywhere">${escapeHTML(chars.join(""))}</strong>Generated securely in this browser.</div>`);break}
 case "qr":{
 const text=$("#qrText").value.trim();if(!text)throw Error("Enter text or a URL.");
 const host=document.createElement("div");host.style.cssText="position:absolute;left:-9999px";document.body.appendChild(host);
 if(typeof QRCode==="undefined"){host.remove();throw Error("QR library did not load. Check your internet connection and refresh.");}
 new QRCode(host,{text,width:260,height:260,colorDark:"#111111",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});
 setTimeout(()=>{const canvas=host.querySelector("canvas");if(!canvas){host.remove();toast("Could not generate QR code.");return;}const url=canvas.toDataURL("image/png");host.remove();showResult(`<img class="qr-preview" src="${url}" alt="Generated QR code"><a class="action-btn download-link" href="${url}" download="toolbox-qr.png">Download QR code</a>`);},100);return}

 case "barcode":{
 const text=$("#barcodeText").value.trim();if(!text)throw Error("Enter a value for the barcode.");
 if(typeof JsBarcode==="undefined")throw Error("Barcode library did not load. Check your internet connection and refresh.");
 const canvas=document.createElement("canvas");
 try{JsBarcode(canvas,text,{format:"CODE128",displayValue:true,margin:12,lineColor:"#111111",background:"#ffffff"});}
 catch(err){throw Error("Enter a valid barcode value using letters or numbers.");}
 const url=canvas.toDataURL("image/png");
 showResult(`<img class="barcode-preview" src="${url}" alt="Generated barcode"><a class="action-btn download-link" href="${url}" download="toolbox-barcode.png">Download barcode PNG</a>`);return}
 case "discount":{
 const price=num("originalPrice"),pct=num("discountPercent");if(!validPositive(price,pct)||pct>100)throw Error("Enter a valid price and discount from 0 to 100%.");
 const saved=price*pct/100,final=price-saved;showResult(`<div class="result"><strong>₹${final.toFixed(2)}</strong>Final price<br>You save ₹${saved.toFixed(2)} (${pct}%)</div>`);break}
 case "dateDiff":{
 const a=$("#dateStart").value,b=$("#dateEnd").value;if(!a||!b)throw Error("Choose both dates.");
 const days=Math.round(Math.abs(new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000);
 showResult(`<div class="result"><strong>${days} days</strong>${(days/7).toFixed(1)} weeks between the selected dates.</div>`);break}
 case "random":{
 const min=num("randomMin"),max=num("randomMax");if(!Number.isInteger(min)||!Number.isInteger(max)||max<min)throw Error("Enter whole numbers. Maximum must be at least minimum.");
 const value=crypto.getRandomValues(new Uint32Array(1))[0]%(max-min+1)+min;showResult(`<div class="result"><strong>${value}</strong>Your random number</div>`);break}
 case "tip":{
 const bill=num("billAmount"),pct=num("tipPercent"),people=Math.floor(num("people"));if(!validPositive(bill,pct,people)||people<1||!Number.isInteger(people))throw Error("Enter a valid bill, tip percentage and number of people.");
 const tip=bill*pct/100,total=bill+tip;
 showResult(`<div class="result"><strong>₹${(total/people).toFixed(2)} per person</strong>Tip: ₹${tip.toFixed(2)} · Total bill: ₹${total.toFixed(2)}<br>Each person pays ₹${(bill/people).toFixed(2)} + ₹${(tip/people).toFixed(2)} tip.</div>`);break}
 }
 }catch(e){toast(e.message)}
}
function countWords(){
 const text=$("#wordText").value,words=text.trim()?text.trim().split(/\s+/).length:0,chars=text.length,sentences=(text.match(/[.!?]+(?=\s|$)/g)||[]).length;
 $("#wordStats").innerHTML=`<div class="stat"><strong>${words}</strong><span>Words</span></div><div class="stat"><strong>${chars}</strong><span>Characters</span></div><div class="stat"><strong>${sentences}</strong><span>Sentences</span></div>`;
 $("#readingTime").textContent=`Estimated reading time: ${words?Math.max(1,Math.ceil(words/200)):0} min`;
}
function copyOutput(){
 const el=$("#toolResult")||$("#caseOutput");let text=el?.innerText||el?.value||"";
 if(activeTool==="case")text=$("#caseOutput").value;
 if(activeTool==="password")text=el?.querySelector("strong")?.textContent||"";
 if(!text){toast("Nothing to copy yet.");return}
 navigator.clipboard?.writeText(text).then(()=>toast("Copied to clipboard!")).catch(()=>toast("Clipboard access unavailable in this browser."));
}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function loadImage(){const f=$("#imageFile").files[0];if(!f)return;if(f.size>15*1024*1024){toast("Choose an image smaller than 15 MB.");return}$("#imageInfo").textContent=`Selected: ${f.name} · ${(f.size/1024).toFixed(1)} KB`;$("#compressImage").disabled=false}
$("#toolGrid").addEventListener("click",e=>{const card=e.target.closest(".tool-card");if(card)showTool(card)});
$("#categories").addEventListener("click",e=>{const b=e.target.closest(".category");if(!b)return;$$(".category").forEach(x=>x.classList.toggle("active",x===b));activeCategory=b.dataset.category;filterTools()});
$("#searchInput").addEventListener("input",filterTools);
function filterTools(){const q=$("#searchInput").value.toLowerCase();let count=0;$$(".tool-card").forEach(c=>{const match=(activeCategory==="All"||c.dataset.category===activeCategory)&&(`${c.dataset.name} ${c.dataset.desc} ${c.dataset.category}`).toLowerCase().includes(q);c.hidden=!match;if(match)count++});$("#toolCount").textContent=`${count} TOOL${count===1?"":"S"}`;$("#emptyState").hidden=count!==0}
$("#closeModal").onclick=closeModal;$("#modalBackdrop").addEventListener("click",e=>{if(e.target===modal)closeModal()});
function closeModal(){modal.hidden=true;document.body.style.overflow=""}
$("#resetTool").onclick=()=>{if(activeTool){const card=$(`[data-tool="${activeTool}"]`);showTool(card)}};
function applyTheme(theme){document.body.classList.toggle("light",theme==="light");$("#themeToggle").innerHTML=(theme==="light"?"☾":"☀")+" <span>"+(theme==="light"?"Dark mode":"Light mode")+"</span>";localStorage.setItem("toolbox-theme",theme)}
$("#themeToggle").onclick=()=>applyTheme(document.body.classList.contains("light")?"dark":"light");
applyTheme(localStorage.getItem("toolbox-theme")||"dark");
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#searchInput").focus()}});
content.addEventListener("click",e=>{
 const c=e.target.closest("[data-case]");if(c){const t=$("#caseText").value;let v=t;if(c.dataset.case==="upper")v=t.toUpperCase();if(c.dataset.case==="lower")v=t.toLowerCase();if(c.dataset.case==="title")v=t.toLowerCase().replace(/\b\w/g,x=>x.toUpperCase());if(c.dataset.case==="sentence")v=t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,x=>x.toUpperCase());$("#caseOutput").value=v}
 if(e.target.id==="compressImage")compressImage();
});
$("#imageQuality")?.addEventListener("input",()=>$("#qualityValue").textContent=$("#imageQuality").value+"%");
let selectedImage=null;
function loadImage(){const f=$("#imageFile").files[0];if(!f)return;if(f.size>15*1024*1024){toast("Choose an image smaller than 15 MB.");return}const reader=new FileReader();reader.onload=()=>{selectedImage=new Image();selectedImage.onload=()=>{$("#imageInfo").textContent=`${selectedImage.width} × ${selectedImage.height}px · ${(f.size/1024).toFixed(1)} KB`};selectedImage.src=reader.result};reader.readAsDataURL(f);$("#compressImage").disabled=false}
function compressImage(){if(!selectedImage)return toast("Choose an image first.");const canvas=document.createElement("canvas");const maxW=Math.max(0,Number($("#imageMaxWidth").value)||0);const scale=maxW>0&&selectedImage.naturalWidth>maxW?maxW/selectedImage.naturalWidth:1;canvas.width=Math.round(selectedImage.naturalWidth*scale);canvas.height=Math.round(selectedImage.naturalHeight*scale);canvas.getContext("2d").drawImage(selectedImage,0,0,canvas.width,canvas.height);const format=$("#imageFormat").value,q=Number($("#imageQuality").value)/100;canvas.toBlob(blob=>{if(!blob)return toast("Image compression failed.");const url=URL.createObjectURL(blob);showResult(`<div class="result"><strong>${(blob.size/1024).toFixed(1)} KB</strong>Compressed image · ${canvas.width} × ${canvas.height}px</div><a class="action-btn" style="display:block;text-align:center;text-decoration:none" href="${url}" download="toolbox-compressed.${format==="image/png"?"png":format==="image/webp"?"webp":"jpg"}">Download compressed image</a>`);},format,q)}
