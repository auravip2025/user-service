const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3001/api/users';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runVerification() {
    console.log('Starting User Service OTP Verification...');

    const testEmail = `test_${Math.floor(Math.random() * 1000)}@example.com`;
    console.log(`Test Email: ${testEmail}`);

    // 1. Request OTP
    console.log(`\n1. Requesting OTP for: ${testEmail}`);
    try {
        const reqOtpRes = await fetch(`${BASE_URL}/auth/otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testEmail })
        });

        if (!reqOtpRes.ok) throw new Error(await reqOtpRes.text());
        console.log('✅ OTP Requested');

        // MOCK: In a real test we'd need to mock Redis or have a backdoor to get the OTP.
        // For now, I will manually inspect Redis logs or assume I need to fetch it from Redis directly.
        // However, since I cannot access Redis directly from this script easily without `redis` lib,
        // I will instruct the user to check the logs where I printed the OTP.
        // WAIT! I *can* use the redis client here if I require it, since it's installed in the project!

        const { createClient } = require('redis');
        const redisClient = createClient({ url: 'redis://localhost:6379' });
        await redisClient.connect();

        const otp = await redisClient.get(`otp:${testEmail}`);
        console.log(`✅ Retrieved OTP from Redis: ${otp}`);
        await redisClient.disconnect();

        // 2. Verify OTP (Registration)
        console.log(`\n2. Verifying OTP (Register/Login)`);
        const verifyRes = await fetch(`${BASE_URL}/auth/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testEmail, otp })
        });

        if (!verifyRes.ok) throw new Error(await verifyRes.text());
        const authData = await verifyRes.json();
        console.log('✅ OTP Verified. User ID:', authData.user.id);
        const userId = authData.user.id;

        // 3. Update Profile
        console.log(`\n3. Updating Profile for: ${userId}`);
        const updateRes = await fetch(`${BASE_URL}/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName: 'Dandan', lastName: 'Master', mobileNumber: '1234567890' })
        });

        if (!updateRes.ok) throw new Error(await updateRes.text());
        const updatedUser = await updateRes.json();
        console.log('✅ Profile Updated:', updatedUser.firstName);

        // 4. Try Changing Email (Should Fail)
        console.log(`\n4. Attempting to change Email (Should Fail)`);
        const failUpdateRes = await fetch(`${BASE_URL}/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'hacked@example.com' })
        });

        if (failUpdateRes.ok) {
            console.error('❌ Failed: API allowed email change!');
        } else {
            console.log('✅ Success: API rejected email change.');
        }

        console.log('\n🎉 OTP Verification Loop SUCCESS!');

    } catch (error) {
        console.error('\n❌ Verification FAILED:', error.message);
    }
}

// Check for Redis dep availability
try {
    require('redis');
    runVerification();
} catch (e) {
    console.error('Redis module not found. Please run `npm install` in user-service');
}
