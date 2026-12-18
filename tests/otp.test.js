const test = require('node:test');
const assert = require('node:assert');
const { extractOtp } = require('../extension/otp.js');

const cases = [
  ['G-482913 is your Google verification code.', '482913', 'Google'],
  ['482913 is your Instagram code. Don\'t share it.', '482913', 'Instagram'],
  ['Your WhatsApp code: 123-456. Don\'t share this code with others', '123456', 'WhatsApp'],
  ['Dear Customer, 739201 is your OTP for transaction of Rs. 2,450.00 at AMAZON on HDFC Bank card XX1234. Valid for 10 mins.', '739201', null],
  ['OTP for login to your SBI account is 55821. Do not share with anyone.', '55821', 'SBI'],
  ['Use 9187 as your one time password to verify your Swiggy account', '9187', 'Swiggy'],
  ['Your Amazon OTP is 604213. Do not share it with anyone.', '604213', 'Amazon'],
  ['<#> 845120 is your Flipkart verification code. FA+9qCX9VSu', '845120', 'Flipkart'],
  ['Microsoft account security code: 7731', '7731', 'Microsoft'],
  ['Your verification code is 4K7P2Q', '4K7P2Q', null],
  ['Your PayPal security code is: 302918. Your code expires in 10 minutes.', '302918', 'PayPal'],
  ['Telegram code: 51734. Do not give this code to anyone, even if they say they are from Telegram!', '51734', 'Telegram'],
  ['Your Uber code is 4417. Never share this code. Reply STOP ENG to 81199 to unsubscribe.', '4417', 'Uber'],
  ['Discord: Your security code is 881-204. Don\'t share it with anyone.', '881204', 'Discord'],
  ['Use verification code 660184 for Microsoft authentication.', '660184', 'Microsoft'],
  ['Apple ID Code: 905112. Don\'t share it with anyone.', '905112', 'Apple'],
  ['Your Facebook confirmation code is 29481033', '29481033', 'Facebook'],
  ['ICICI Bank: OTP is 482610 for txn of INR 1,299.00 at Myntra on card ending 9012. Valid 5 min.', '482610', null],
  ['Rs.5000 credited to A/c XX4821 on 12-03-2026. Avl Bal Rs.12,345', null],
  ['Hey, are we meeting at 5 tomorrow? Call me on 9876543210', null],
  ['Happy New Year 2026! Get 50% off on all orders today.', null],
  ['Your bill of Rs 849 is due on 05-01-2027. Pay now to avoid late fee.', null],
  ['Your order #48211234 has been shipped and will arrive by 2026', null],
];

for (const [sms, code, source] of cases) {
  test(sms.slice(0, 60), () => {
    const r = extractOtp(sms);
    if (code === null) return assert.strictEqual(r, null);
    assert.ok(r, 'expected a code');
    assert.strictEqual(r.code, code);
    if (source !== undefined && source !== null) assert.strictEqual(r.source, source);
  });
}
