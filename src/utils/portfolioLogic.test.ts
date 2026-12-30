import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildWhatsAppConnectUrl,
  categorizeRepo,
  computeBookSpreadState,
  filterRepos,
  formatPlateNumber,
  validateContactNoteInput,
  validateGuestbookInput,
  type RepoItem,
} from './portfolioLogic.ts';

describe('categorizeRepo & filterRepos', () => {
  const sample: RepoItem[] = [
    {
      id: 1,
      name: 'SPARK-Hexapod-v1',
      description: '12-DOF hexapod robot with analytical IK',
      language: 'Python',
      stars: 12,
      htmlUrl: 'https://github.com/JaideepChouhan/SPARK-Hexapod-v1',
    },
    {
      id: 2,
      name: 'DTMPointNet2',
      description: 'LiDAR ground classification with PyTorch',
      language: 'Python',
      stars: 7,
      htmlUrl: 'https://github.com/JaideepChouhan/DTMPointNet2',
    },
    {
      id: 3,
      name: 'Smart-Earthing-Monitoring-System',
      description: 'ESP32 earthing telemetry build',
      language: 'C++',
      stars: 4,
      htmlUrl: 'https://github.com/JaideepChouhan/Smart-Earthing-Monitoring-System',
    },
    {
      id: 4,
      name: 'atelier-sketches',
      description: 'Minimal studies and notebooks',
      language: 'Markdown',
      stars: 2,
      htmlUrl: 'https://github.com/JaideepChouhan/atelier-sketches',
    },
  ];

  it('classifies repos across all four studio categories', () => {
    assert.equal(categorizeRepo(sample[0]), 'Robotics & ROS 2');
    assert.equal(categorizeRepo(sample[1]), 'AI & Perception');
    assert.equal(categorizeRepo(sample[2]), 'Embedded');
    assert.equal(categorizeRepo(sample[3]), 'Creative');
  });

  it('filters repos accurately and preserves all when All selected', () => {
    assert.equal(filterRepos(sample, 'All').length, 4);
    assert.equal(filterRepos(sample, 'Robotics & ROS 2').length, 1);
    assert.equal(filterRepos(sample, 'AI & Perception')[0].name, 'DTMPointNet2');
    assert.equal(filterRepos(sample, 'Embedded')[0].name, 'Smart-Earthing-Monitoring-System');
  });
});

describe('computeBookSpreadState', () => {
  it('flips sheets smoothly right-to-left (0 to -180deg) with exact partial sensitivity', () => {
    const start = computeBookSpreadState(0, 4);
    assert.equal(start.activeSpread, 0);
    assert.equal(start.sheets[0].angleDeg, 0);
    assert.equal(start.sheets[0].zIndex, 4); // top of right stack

    // Micro-scroll halfway through sheet 0
    const micro = computeBookSpreadState(0.0625, 4); // 25% of first sheet
    assert.equal(micro.sheets[0].angleDeg, -45);
    assert.ok(micro.sheets[0].shadowOpacity > 0.25);
    assert.equal(micro.sheets[1].angleDeg, 0);
    assert.equal(micro.sheets[0].zIndex, 4);

    // Past -90deg, sheet 0 crosses spine and stacks onto left side
    const crossed = computeBookSpreadState(0.1875, 4); // 75% of first sheet
    assert.equal(crossed.sheets[0].angleDeg, -135);
    assert.equal(crossed.sheets[0].zIndex, 1);

    // End state: all leaves flipped flat left, newest turned leaf on top
    const end = computeBookSpreadState(1, 4);
    assert.equal(end.activeSpread, 4);
    assert.equal(end.sheets[0].angleDeg, -180);
    assert.equal(end.sheets[3].angleDeg, -180);
    assert.equal(end.sheets[3].zIndex, 4); // topmost on left stack
    assert.equal(end.sheets[0].zIndex, 1);
  });

  it('clamps out-of-range scroll progress safely', () => {
    assert.equal(computeBookSpreadState(-2, 4).activeSpread, 0);
    assert.equal(computeBookSpreadState(4, 4).activeSpread, 4);
    assert.equal(formatPlateNumber(0, 4), '01 / 04');
    assert.equal(formatPlateNumber(9, 4), '04 / 04');
  });
});

describe('buildWhatsAppConnectUrl', () => {
  it('builds a valid encoded wa.me link', () => {
    const res = buildWhatsAppConnectUrl({
      name: 'Aarav',
      reason: 'Collaboration',
      context: 'Interested in collaborating on ROS 2 legged locomotion.',
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.ok(res.url.startsWith('https://wa.me/917878944425?text='));
      assert.ok(decodeURIComponent(res.url).includes('Aarav'));
    }
  });

  it('rejects short names or empty context', () => {
    assert.equal(
      buildWhatsAppConnectUrl({ name: 'A', reason: 'Event', context: 'Invite to Jaipur talk.' }).ok,
      false
    );
    assert.equal(
      buildWhatsAppConnectUrl({ name: 'Meera', reason: 'Event', context: 'Hi' }).ok,
      false
    );
  });
});

describe('form validation matching Firestore rules', () => {
  it('validates guestbook signatures', () => {
    assert.equal(
      validateGuestbookInput({ authorName: 'Rohan', affiliation: 'Jaipur', message: 'Beautiful studio archive!' }).ok,
      true
    );
    assert.equal(
      validateGuestbookInput({ authorName: 'R', affiliation: '', message: 'Nice work' }).ok,
      false
    );
    assert.equal(
      validateGuestbookInput({ authorName: 'Rohan', affiliation: '', message: 'Hi' }).ok,
      false
    );
  });

  it('validates private contact notes', () => {
    assert.equal(
      validateContactNoteInput({
        senderName: 'Priya Sharma',
        senderEmail: 'priya@example.com',
        reason: 'Robotics Role',
        message: 'We are hiring an autonomous systems engineer in Bengaluru.',
      }).ok,
      true
    );
    assert.equal(
      validateContactNoteInput({
        senderName: 'Priya',
        senderEmail: 'invalid-email',
        reason: 'Event',
        message: 'Would love to invite you as a speaker.',
      }).ok,
      false
    );
  });
});
