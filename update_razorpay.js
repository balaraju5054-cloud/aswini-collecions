const fs = require('fs');

const razorpayCode = `
<!-- RAZORPAY INTEGRATION -->
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script>
// Reusable payNow function for official Razorpay integration
function payNow(amount, productName) {
    var options = {
        "key": "rzp_test_xxxxxxxxx", // Test key as requested
        "amount": amount * 100, // Amount is in currency subunits. Default currency is INR. Hence, 50000 refers to 50000 paise
        "currency": "INR",
        "name": "Aswini Collections",
        "description": "Payment for " + productName,
        "image": "logo1.png", // Keep current UI/design unchanged
        "handler": function (response){
            // Show payment success popup after successful payment
            alert("Payment Successful! 🎉\\nPayment ID: " + response.razorpay_payment_id + "\\nProduct: " + productName);
            
            // If they paid from cart, empty cart
            if(productName === "Cart Checkout" && typeof cart !== 'undefined') {
                cart = [];
                updateCart();
                closeCart();
            }
        },
        "prefill": {
            "name": "Customer",
            "email": "customer@example.com",
            "contact": "9999999999"
        },
        "theme": {
            "color": "#8d2045" // Theme color as requested
        }
    };
    var rzp1 = new Razorpay(options);
    rzp1.on('payment.failed', function (response){
            alert("Payment Failed! ❌\\nReason: " + response.error.description);
    });
    rzp1.open();
}

// Override cart checkout to use Razorpay
window.goToPayment = function() {
    var totalElement = document.getElementById('cartTotal');
    if(totalElement) {
        var totalText = totalElement.innerText;
        var total = parseInt(totalText.replace(/[^0-9]/g, ''));
        if(total > 0) {
            payNow(total, "Cart Checkout");
        } else {
            alert("Your cart is empty!");
        }
    }
}
</script>
`;

let files = fs.readdirSync('.').filter(f => f.endsWith('.html'));

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Skip if already injected
    if(content.includes('checkout.razorpay.com/v1/checkout.js')) {
        console.log("Skipping", file);
        return;
    }

    // Replace the Buy Now button dynamically based on the preceding h3 and price
    // Using a regex that captures the product block specifically
    let newContent = content.replace(/<h3>\s*(.*?)\s*<\/h3>([\s\S]*?)<div class="new-price">₹?([\d,]+)<\/div>([\s\S]*?)<button class="buy-btn"[^>]*>\s*Buy Now\s*<\/button>/g, 
        (match, name, middle1, price, middle2) => {
            let cleanPrice = price.replace(/,/g, '');
            return `<h3>${name}</h3>${middle1}<div class="new-price">₹${price}</div>${middle2}<button class="buy-btn" onclick="payNow(${cleanPrice}, '${name}')">Buy Now</button>`;
    });

    // Inject the Razorpay script before closing body
    newContent = newContent.replace(/<\/body>/i, razorpayCode + '\n</body>');

    fs.writeFileSync(file, newContent, 'utf8');
    console.log("Updated", file);
});
