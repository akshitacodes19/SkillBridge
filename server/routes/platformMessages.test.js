const { test } = require('node:test');
const assert = require('node:assert/strict');
const PlatformMessage = require('../models/PlatformMessage');
const router = require('./platformMessages');

const userId = '64a1b2c3d4e5f67890123456';
const messageId = '64a1b2c3d4e5f67890123457';

function getHandler(method, path) {
  const layer = router.stack.find(item => (
    item.route &&
    item.route.path === path &&
    item.route.methods[method]
  ));
  const handlers = layer.route.stack;
  return handlers[handlers.length - 1].handle;
}

function createResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('user message list includes per-user read status without exposing readBy', async () => {
  const originalFind = PlatformMessage.find;
  const messages = [
    {
      _id: messageId,
      title: 'Campus update',
      readBy: [{ toString: () => userId }],
      toObject() {
        return { _id: this._id, title: this.title, readBy: this.readBy };
      }
    },
    {
      _id: '64a1b2c3d4e5f67890123458',
      title: 'Placement notice',
      readBy: [],
      toObject() {
        return { _id: this._id, title: this.title, readBy: this.readBy };
      }
    }
  ];
  const query = {
    select() {
      return this;
    },
    sort() {
      return Promise.resolve(messages);
    }
  };
  PlatformMessage.find = () => query;

  try {
    const response = createResponse();
    await getHandler('get', '/').call(null, { user: { _id: userId } }, response);

    assert.deepEqual(response.body.map(message => message.isRead), [true, false]);
    assert.equal('readBy' in response.body[0], false);
  } finally {
    PlatformMessage.find = originalFind;
  }
});

test('mark-read endpoint records the current user idempotently', async () => {
  const originalFindByIdAndUpdate = PlatformMessage.findByIdAndUpdate;
  let update;
  PlatformMessage.findByIdAndUpdate = async (id, operation) => {
    update = { id, operation };
    return { _id: id };
  };

  try {
    const response = createResponse();
    await getHandler('post', '/:messageId/read').call(null, {
      params: { messageId },
      user: { _id: userId, isAdmin: false }
    }, response);

    assert.deepEqual(update, {
      id: messageId,
      operation: { $addToSet: { readBy: userId } }
    });
    assert.deepEqual(response.body, { isRead: true });
  } finally {
    PlatformMessage.findByIdAndUpdate = originalFindByIdAndUpdate;
  }
});

test('admin creation broadcasts the saved global message to notification sockets', async () => {
  const originalCreate = PlatformMessage.create;
  const notificationNamespace = { emit: () => {} };
  let emitted;
  notificationNamespace.emit = (...args) => {
    emitted = args;
  };
  const createdAt = new Date('2026-01-02T03:04:05.000Z');
  PlatformMessage.create = async data => ({
    ...data,
    _id: messageId,
    createdAt,
    updatedAt: createdAt
  });

  try {
    const response = createResponse();
    await getHandler('post', '/admin').call(null, {
      body: { title: 'Campus update', message: 'A new event is available.' },
      app: { get: () => notificationNamespace }
    }, response);

    assert.equal(response.statusCode, 201);
    assert.equal(emitted[0], 'platformMessage');
    assert.equal(emitted[1]._id, messageId);
    assert.equal(emitted[1].isRead, false);
  } finally {
    PlatformMessage.create = originalCreate;
  }
});
