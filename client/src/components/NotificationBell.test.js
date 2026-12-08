import React, { act } from 'react';
import '@testing-library/jest-dom/extend-expect';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import NotificationBell from './NotificationBell';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { io } from 'socket.io-client';

jest.mock('../contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));

jest.mock('../config/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn()
  }
}));

jest.mock('socket.io-client', () => ({
  io: jest.fn()
}));

const mockSocket = {
  on: jest.fn(),
  disconnect: jest.fn()
};

beforeEach(() => {
  jest.clearAllMocks();
  io.mockReturnValue(mockSocket);
  useAuth.mockReturnValue({
    user: { _id: 'user-1' },
    token: 'user-token'
  });
  api.get.mockResolvedValue({ data: [] });
  api.post.mockResolvedValue({ data: { isRead: true } });
});

test('loads persistent unread messages and marks them read', async () => {
  api.get.mockResolvedValue({
    data: [{
      _id: 'message-1',
      title: 'Campus update',
      message: 'Placement registration opens today.',
      createdAt: '2026-12-01T10:00:00.000Z',
      isRead: false
    }]
  });

  render(<NotificationBell />);

  const bell = await screen.findByRole('button', { name: 'Notifications, 1 unread' });
  expect(io).toHaveBeenCalledWith(
    expect.stringMatching(/\/notifications$/),
    { auth: { token: 'user-token' } }
  );
  fireEvent.click(bell);
  expect(await screen.findByText('Placement registration opens today.')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Mark as read/ }));

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith('/platform-messages/message-1/read');
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });
});

test('adds socket notifications to the unread count in real time', async () => {
  render(<NotificationBell />);
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/platform-messages'));

  const listener = mockSocket.on.mock.calls.find(([eventName]) => (
    eventName === 'platformMessage'
  ))[1];

  act(() => {
    listener({
      _id: 'message-live',
      title: 'New announcement',
      message: 'A new campus announcement.',
      createdAt: '2026-12-02T10:00:00.000Z'
    });
  });

  expect(await screen.findByRole('button', { name: 'Notifications, 1 unread' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Notifications, 1 unread' }));
  expect(await screen.findByText('A new campus announcement.')).toBeInTheDocument();
});
