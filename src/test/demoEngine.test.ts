import { describe, it, expect, beforeEach } from 'vitest';
import { demoEngine, resetDemoState } from '@/lib/demo/engine';

describe('Whee-Go Core Business Logic & Security Parity', () => {
  beforeEach(() => {
    resetDemoState();
  });

  it('keeps newly registered users PENDING and blocks unverified ride creation or joining', () => {
    const newUser = demoEngine.register({
      fullName: 'Riya Meena',
      universityEmail: 'riya@example.edu',
      universityIdNumber: 'JU25IT0099',
      phoneNumber: '+91 98290 12345',
      password: 'Password123',
      department: 'Information Technology',
      accountType: 'student',
      semester: '3rd Semester',
    });

    expect(newUser.verificationStatus).toBe('PENDING');

    expect(() =>
      demoEngine.createRide({
        startingLocation: 'JECRC University',
        destination: 'Jaipur Airport',
        departureAt: new Date(Date.now() + 3_600_000).toISOString(),
        maxGroupSize: 3,
        deadlineMinutes: 15,
        transportPreference: 'Taxi',
      })
    ).toThrow(/VERIFIED/i);

    expect(() => demoEngine.expressInterest('demo-ride-2')).toThrow(/VERIFIED/i);
  });

  it('enforces admin-only ID verification approval, rejection reason, and audit logging', () => {
    demoEngine.loginAsDemoAccount('demo-user-ananya');
    const doc = demoEngine.submitVerificationDocument('data:image/png;base64,abc', 'id.png');
    expect(doc.submissionStatus).toBe('PENDING');

    // Non-admin cannot review
    demoEngine.loginAsDemoAccount('demo-user-aarav');
    expect(() => demoEngine.adminReviewVerification(doc.id, 'VERIFIED')).toThrow(/Forbidden/i);

    // Admin can reject only with reason >= 5 chars
    demoEngine.loginAsDemoAccount('demo-user-tara');
    expect(() => demoEngine.adminReviewVerification(doc.id, 'REJECTED', 'no')).toThrow(/reason/i);

    // Admin approves
    demoEngine.adminReviewVerification(doc.id, 'VERIFIED');
    const adminData = demoEngine.adminGetAllData();
    const updatedProfile = adminData.profiles.find((p) => p.id === 'demo-user-ananya');
    expect(updatedProfile?.verificationStatus).toBe('VERIFIED');
    expect(adminData.auditLogs.some((l) => l.action === 'VERIFICATION_VERIFIED')).toBe(true);
  });

  it('enforces group capacity (creator included) and strict owner-only withdrawal rules', () => {
    // Meera posts a ride with maxGroupSize = 2 (creator + 1 accepted member)
    demoEngine.loginAsDemoAccount('demo-user-meera');
    const ride = demoEngine.createRide({
      startingLocation: 'JECRC University',
      destination: 'Jaipur Railway Station',
      departureAt: new Date(Date.now() + 7_200_000).toISOString(),
      maxGroupSize: 2,
      deadlineMinutes: 30,
      transportPreference: 'Taxi',
    });

    // Aarav and Kabir both express interest
    demoEngine.loginAsDemoAccount('demo-user-aarav');
    const aaravInt = demoEngine.expressInterest(ride.id);

    demoEngine.loginAsDemoAccount('demo-user-kabir');
    const kabirInt = demoEngine.expressInterest(ride.id);

    // Ride creator (Meera) CANNOT withdraw Aarav's interest
    demoEngine.loginAsDemoAccount('demo-user-meera');
    expect(() => demoEngine.withdrawInterest(aaravInt.id)).toThrow(/Forbidden/i);

    // Unrelated user (Rohan) CANNOT withdraw Aarav's interest
    demoEngine.loginAsDemoAccount('demo-user-rohan');
    expect(() => demoEngine.withdrawInterest(aaravInt.id)).toThrow(/Forbidden/i);

    // Meera accepts Aarav -> group becomes FULL (2/2)
    demoEngine.loginAsDemoAccount('demo-user-meera');
    const convId = demoEngine.acceptInterest(aaravInt.id);
    expect(convId).toBeTruthy();

    const fullRide = demoEngine.getRideById(ride.id);
    expect(fullRide?.status).toBe('FULL');

    // Accepting Kabir now fails because group is full
    expect(() => demoEngine.acceptInterest(kabirInt.id)).toThrow();

    // Aarav withdraws his own accepted interest -> ride re-opens to ACTIVE and chat locks
    demoEngine.loginAsDemoAccount('demo-user-aarav');
    const withdrawn = demoEngine.withdrawInterest(aaravInt.id);
    expect(withdrawn.status).toBe('WITHDRAWN');
    expect(demoEngine.getRideById(ride.id)?.status).toBe('ACTIVE');
    expect(() => demoEngine.sendMessage(convId, 'Still talking?')).toThrow(/locked/i);
  });

  it('locks conversation automatically on ride completion while preserving history', () => {
    demoEngine.loginAsDemoAccount('demo-user-aarav');
    // demo-conv-1 belongs to demo-ride-1 (created by Aarav, accepted Kabir)
    const msg = demoEngine.sendMessage('demo-conv-1', 'See you at Main Gate!');
    expect(msg.messageContent).toBe('See you at Main Gate!');

    demoEngine.completeRide('demo-ride-1');

    // Sending new message is rejected
    expect(() => demoEngine.sendMessage('demo-conv-1', 'After completion')).toThrow(/locked/i);

    // History remains accessible to participant
    const history = demoEngine.getMessages('demo-conv-1');
    expect(history.some((m) => m.messageContent === 'See you at Main Gate!')).toBe(true);

    // Unrelated user cannot read conversation
    demoEngine.loginAsDemoAccount('demo-user-rohan');
    expect(() => demoEngine.getMessages('demo-conv-1')).toThrow(/Forbidden/i);
  });

  it('rejects duplicate or ineligible reviews and allows one review per completed connection', () => {
    demoEngine.loginAsDemoAccount('demo-user-aarav');
    // demo-ride-7 is already completed with Meera; seed already has 1 review from Aarav -> Meera
    expect(() =>
      demoEngine.submitReview({
        rideId: 'demo-ride-7',
        reviewedUserId: 'demo-user-meera',
        rating: 4,
      })
    ).toThrow(/already submitted/i);

    // Meera can submit her review of Aarav once
    demoEngine.loginAsDemoAccount('demo-user-meera');
    const rev = demoEngine.submitReview({
      rideId: 'demo-ride-7',
      reviewedUserId: 'demo-user-aarav',
      rating: 5,
      reviewContent: 'Great coordination',
    });
    expect(rev.rating).toBe(5);
  });
});
