import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RideCard } from '@/components/rides/RideCard';
import { OtpInput } from '@/components/auth/OtpInput';
import type { RideRequest } from '@/types/domain';

const sampleRide: RideRequest = {
  id: 'ride-101',
  creatorId: 'user-creator',
  startingLocation: 'JECRC University',
  destination: 'Jaipur Railway Station',
  departureAt: new Date(Date.now() + 3_600_000).toISOString(),
  maxGroupSize: 4,
  confirmationDeadline: new Date(Date.now() + 900_000).toISOString(),
  transportPreference: 'Taxi',
  additionalMessage: 'Leaving after 5 PM lecture.',
  status: 'ACTIVE',
  completedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  acceptedCount: 1,
  creator: {
    id: 'user-creator',
    fullName: 'Aarav Sharma',
    avatarUrl: null,
    accountType: 'student',
    department: 'CSE',
    semester: '6th Semester',
    designation: null,
    verificationStatus: 'VERIFIED',
    accountStatus: 'ACTIVE',
    isDemo: false,
    createdAt: new Date().toISOString(),
  },
  myInterest: null,
};

describe('UI Components: RideCard & OtpInput', () => {
  it('hides Withdraw Interest on unjoined rides and shows it only for owner of PENDING/ACCEPTED interest', () => {
    const { rerender } = render(
      <MemoryRouter>
        <RideCard ride={sampleRide} currentUserId="user-viewer" onExpressInterest={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.queryByRole('button', { name: /withdraw interest/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /i'm interested/i })).toBeInTheDocument();

    const joinedRide: RideRequest = {
      ...sampleRide,
      myInterest: {
        id: 'int-1',
        rideId: sampleRide.id,
        userId: 'user-viewer',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };

    rerender(
      <MemoryRouter>
        <RideCard ride={joinedRide} currentUserId="user-viewer" onWithdrawInterest={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /withdraw interest/i })).toBeInTheDocument();
  });

  it('supports pasting a 6-digit OTP and submitting', async () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onResend = vi.fn().mockResolvedValue(undefined);

    const { rerender } = render(
      <OtpInput value="" onChange={onChange} onSubmit={onSubmit} onResend={onResend} />
    );

    const firstDigit = screen.getByLabelText('OTP digit 1');
    fireEvent.paste(firstDigit, {
      clipboardData: { getData: () => '482910' },
    });
    expect(onChange).toHaveBeenCalledWith('482910');

    rerender(
      <OtpInput value="482910" onChange={onChange} onSubmit={onSubmit} onResend={onResend} />
    );
    const verifyBtn = screen.getByRole('button', { name: /verify email code/i });
    expect(verifyBtn).toBeEnabled();
    fireEvent.click(verifyBtn);
    expect(onSubmit).toHaveBeenCalledWith('482910');
  });
});
