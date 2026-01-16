// تشغيل النظام
window.onload = () => {
    // تحديد التاريخ الافتراضي
    document.getElementById('invoiceDate').valueAsDate = new Date();
    
    // جلب رقم الفاتورة
    initInvoiceNumber();

    // إضافة أول 3 صفوف كعينة
    for(let i=0; i<1; i++) addRow();
};

function initInvoiceNumber() {
    let lastNum = localStorage.getItem('pro_inv_no') || 1001;
    document.getElementById('invoiceNumber').value = lastNum;
}

function addRow() {
    const tbody = document.getElementById("tbody");
    const row = document.createElement("tr");

    row.innerHTML = `
        <td><input type="text" class="desc" placeholder="وصف العنصر..."></td>
        <td><input type="number" class="qty" value="1" min="1" oninput="calculate()"></td>
        <td><input type="number" class="price" value="0.00" step="0.01" oninput="calculate()"></td>
        <td class="item-total" style="font-weight: bold;">0.00</td>
        <td class="no-print"><button onclick="this.closest('tr').remove(); calculate();" style="border:none; background:none; color:#ef4444; cursor:pointer; font-size:18px;">×</button></td>
    `;

    // دعم Enter للإضافة السريعة
    row.querySelector(".price").addEventListener("keypress", (e) => {
        if (e.key === "Enter") addRow();
    });

    tbody.appendChild(row);
    row.querySelector(".desc").focus();
}

function calculate() {
    const rows = document.querySelectorAll("#tbody tr");
    const currency = document.getElementById("currencySelector").value;
    let subtotal = 0;

    rows.forEach(row => {
        const qty = parseFloat(row.querySelector(".qty").value) || 0;
        const price = parseFloat(row.querySelector(".price").value) || 0;
        const total = qty * price;
        row.querySelector(".item-total").innerText = total.toLocaleString(undefined, {minimumFractionDigits: 2});
        subtotal += total;
    });

    const taxEnabled = document.getElementById("taxStatus").checked;
    const taxRate = parseFloat(document.getElementById("taxRate").value) || 0;
    const taxValue = taxEnabled ? (subtotal * (taxRate / 100)) : 0;
    const grandTotal = subtotal + taxValue;

    // تحديث العرض
    document.getElementById("taxRateLabel").innerText = taxRate;
    document.getElementById("subTotal").innerText = `${subtotal.toLocaleString()} ${currency}`;
    document.getElementById("taxValue").innerText = `${taxValue.toLocaleString()} ${currency}`;
    document.getElementById("grandTotal").innerText = `${grandTotal.toLocaleString()} ${currency}`;
}

function toggleTax() {
    const isEnabled = document.getElementById("taxStatus").checked;
    document.getElementById("taxSettings").style.display = isEnabled ? "block" : "none";
    document.getElementById("taxDisplay").style.display = isEnabled ? "flex" : "none";
    calculate();
}

function validateAndProcess() {
    const client = document.getElementById("clientName").value.trim();
    const total = parseFloat(document.getElementById("grandTotal").innerText.replace(/,/g, ''));

    if (!client) {
        alert("يرجى إدخال اسم العميل");
        document.getElementById("clientName").focus();
        return;
    }

    if (total <= 0) {
        alert("الفاتورة فارغة!");
        return;
    }

    // حفظ الرقم للفاتورة القادمة
    let currentNum = parseInt(document.getElementById("invoiceNumber").value);
    localStorage.setItem('pro_inv_no', currentNum + 1);

    // أمر الطباعة
    window.print();
}

function resetInvoiceCounter() {
    if(confirm("هل تريد تصفير عداد الفواتير؟")) {
        localStorage.setItem('pro_inv_no', 1001);
        location.reload();
    }
}