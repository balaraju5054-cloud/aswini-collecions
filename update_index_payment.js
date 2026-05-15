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

let content = fs.readFileSync('index.html', 'utf8');

// Strip out existing razorpay scripts and checkout.js to avoid duplicates
content = content.replace(/<!-- RAZORPAY[\s\S]*?<\/script>/gi, '');
content = content.replace(/<script src="https:\/\/checkout\.razorpay\.com\/v1\/checkout\.js"><\/script>/gi, '');

// The existing Buy Now buttons in index.html use onclick="addToCart(...)"
// The user asked to keep the Add To Cart working, but Buy Now should trigger payNow
// Let's replace the Buy Now button's onclick to use payNow
content = content.replace(/<button class="buy-btn"\s*onclick="addToCart\(\s*'(.*?)'\s*,\s*(\d+)\s*,\s*'(.*?)'\s*\)">(.*?)Buy Now(.*?)<\/button>/gi, 
    '<button class="buy-btn" onclick="payNow($2, \'$1\')">$4Buy Now$5</button>');

// Inject the new script before </body>
content = content.replace(/<\/body>/i, razorpayCode + '\n</body>');

fs.writeFileSync('index.html', content, 'utf8');
console.log("Updated index.html");
