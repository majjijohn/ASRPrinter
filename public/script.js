const $ = (id) => document.getElementById(id);
let currentStep = 1;
let selectedFile = null;
let selectedMethod = "UPI";
const panels = ["uploadPanel","settingsPanel","paymentPanel","completePanel"];
const tabs = [...document.querySelectorAll(".step-tab")];

// The kiosk is the default view. Scanning its session QR opens the customer flow.
const customerView = new URLSearchParams(window.location.search).has("customer");
document.body.classList.add(customerView ? "customer-mode" : "machine-mode");
$("viewLabel").textContent = customerView ? "Customer phone preview" : "Machine ready";
$("viewSwitch").textContent = customerView ? "Back to machine view" : "Preview customer phone";
$("viewSwitch").href = customerView ? window.location.pathname : `${window.location.pathname}?customer=1`;

function showStep(step) {
  currentStep = step;
  panels.forEach((id,i) => $(id).classList.toggle("active", i === step-1));
  tabs.forEach((tab,i) => {
    tab.classList.toggle("active", i === step-1);
    tab.classList.toggle("done", i < step-1);
  });
  $("stepIndicator").textContent = `STEP 0${step} / 04`;
  window.scrollTo({top: document.querySelector(".workspace").offsetTop - 15, behavior:"smooth"});
}
function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(()=>el.classList.remove("show"),2600);
}
function formatSize(bytes) { return bytes < 1024*1024 ? `${(bytes/1024).toFixed(0)} KB` : `${(bytes/1024/1024).toFixed(1)} MB`; }
function chooseFile(file) {
  if (!file) return;
  const allowed = /\.(pdf|doc|docx|jpe?g|png)$/i.test(file.name);
  if (!allowed) return toast("Please choose a PDF, DOC, DOCX, JPG or PNG file.");
  if (file.size > 20*1024*1024) return toast("File is larger than 20 MB.");
  selectedFile = file;
  $("fileName").textContent = file.name;
  $("fileSize").textContent = formatSize(file.size);
  $("fileRow").classList.remove("hidden");
  $("dropZone").classList.add("hidden");
  $("continueUpload").disabled = false;
}
$("fileInput").addEventListener("change", e => chooseFile(e.target.files[0]));
$("removeFile").addEventListener("click", () => {
  selectedFile = null; $("fileInput").value = ""; $("fileRow").classList.add("hidden");
  $("dropZone").classList.remove("hidden"); $("continueUpload").disabled = true;
});
["dragenter","dragover"].forEach(evt=>$("dropZone").addEventListener(evt,e=>{e.preventDefault();$("dropZone").style.borderColor="#073d2c"}));
["dragleave","drop"].forEach(evt=>$("dropZone").addEventListener(evt,e=>{e.preventDefault();$("dropZone").style.borderColor=""}));
$("dropZone").addEventListener("drop",e=>chooseFile(e.dataTransfer.files[0]));
function price() {
  const copies = Math.max(1, Math.min(50, Number($("copies").value)||1));
  $("copies").value = copies;
  const rate = $("color").value === "color" ? 10 : 2;
  const sideFactor = $("sides").value === "double" ? .75 : 1;
  return copies * rate * sideFactor;
}
function updatePrice() {
  const total = `₹${price().toFixed(2)}`;
  $("settingsTotal").textContent = total;
  $("paymentTotal").textContent = total;
}
$("continueUpload").addEventListener("click",()=>{if(!selectedFile)return;showStep(2);updatePrice()});
$("continueSettings").addEventListener("click",()=>{updatePrice();showStep(3)});
$("minusCopies").addEventListener("click",()=>{$("copies").value=Math.max(1,Number($("copies").value)-1);updatePrice()});
$("plusCopies").addEventListener("click",()=>{$("copies").value=Math.min(50,Number($("copies").value)+1);updatePrice()});
["copies","color","sides","paper"].forEach(id=>$(id).addEventListener("change",updatePrice));
document.querySelectorAll("[data-back]").forEach(btn=>btn.addEventListener("click",()=>showStep(Number(btn.dataset.back))));
tabs.forEach(tab=>tab.addEventListener("click",()=>{const step=Number(tab.dataset.step);if(step<currentStep)showStep(step)}));
$("payNow").addEventListener("click", async () => {
  const button = $("payNow");
  button.disabled = true;
  try {
    const orderResponse = await fetch("/api/create-order", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ copies: Number($("copies").value), color: $("color").value, sides: $("sides").value })
    });
    const orderData = await orderResponse.json();
    if (!orderResponse.ok) throw new Error(orderData.error || "Could not start checkout.");
    const checkout = new Razorpay({
      key: orderData.keyId, amount: orderData.amount, currency: orderData.currency,
      name: "ASR Printer", description: "Xerox print job", order_id: orderData.orderId,
      handler: async (response) => {
        try {
          const verifyResponse = await fetch("/api/verify-payment", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response)
          });
          const result = await verifyResponse.json();
          if (!verifyResponse.ok || !result.verified) throw new Error(result.error || "Payment verification failed.");
          $("receiptFile").textContent = selectedFile ? selectedFile.name : "document.pdf";
          $("receiptCopies").textContent = $("copies").value;
          $("receiptTotal").textContent = `₹${price().toFixed(2)}`;
          showStep(4);
          toast("Payment verified. The kiosk can now process your print job.");
        } catch (error) { toast(error.message); }
        finally { button.disabled = false; }
      },
      modal: { ondismiss: () => { button.disabled = false; } },
      theme: { color: "#073d2c" }
    });
    checkout.open();
  } catch (error) {
    toast(error.message);
    button.disabled = false;
  }
});$("newJob").addEventListener("click",()=>{
  selectedFile=null;$("fileInput").value="";$("fileRow").classList.add("hidden");$("dropZone").classList.remove("hidden");
  $("continueUpload").disabled=true;$("copies").value=1;$("color").value="bw";$("sides").value="single";
  document.querySelectorAll(".payment-method").forEach(b=>b.classList.remove("selected"));
  updatePrice();showStep(1);toast("Ready for your next print job.");
});
updatePrice();
