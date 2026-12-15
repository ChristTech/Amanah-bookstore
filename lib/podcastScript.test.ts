import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countScriptWords,
  getActiveScriptCueIndex,
  getScriptCueSeekTime,
  parsePodcastScript,
} from './podcastScript';

void test('parsePodcastScript parses SRT/WebVTT blocks with exact start timestamps', () => {
  const vtt = `WEBVTT

1
00:00:02.500 --> 00:00:08.000
Welcome to Amanah Saais audio notes.

2
00:00:10.000 --> 00:00:18.000
Tonight we explore how stories begin.`;

  const cues = parsePodcastScript(vtt);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].timeSec, 2.5);
  assert.equal(cues[0].timeLabel, '0:02');
  assert.equal(cues[0].text, 'Welcome to Amanah Saais audio notes.');
  assert.equal(cues[1].timeSec, 10);
  assert.equal(cues[1].timeLabel, '0:10');
});

void test('parsePodcastScript parses bracketed inline timestamps and syncs active cue accurately', () => {
  const script = `[00:00] Opening reflection on writing with faith.
[00:30] Building vivid worlds that feel lived-in.
[01:15] Closing gratitude to every reader.`;

  const cues = parsePodcastScript(script);
  assert.equal(cues.length, 3);
  assert.equal(cues[0].timeSec, 0);
  assert.equal(cues[1].timeSec, 30);
  assert.equal(cues[2].timeSec, 75);

  assert.equal(getActiveScriptCueIndex(cues, 0, 120), 0);
  assert.equal(getActiveScriptCueIndex(cues, 29, 120), 0);
  assert.equal(getActiveScriptCueIndex(cues, 30, 120), 1);
  assert.equal(getActiveScriptCueIndex(cues, 80, 120), 2);
  assert.equal(getScriptCueSeekTime(cues, 2, 120), 75);
});

void test('parsePodcastScript parses plain prose paragraphs and syncs proportionally to duration', () => {
  const prose = `Short opening line here.

A much longer middle paragraph that carries the main reflection of this episode across several sentences so it receives a proportionally larger share of the audio playback timeline.

Closing blessing.`;

  const cues = parsePodcastScript(prose);
  assert.equal(cues.length, 3);
  assert.equal(cues[0].timeSec, null);

  assert.equal(getActiveScriptCueIndex(cues, 0, 100), 0);
  assert.equal(getActiveScriptCueIndex(cues, 50, 100), 1);
  assert.equal(getActiveScriptCueIndex(cues, 98, 100), 2);

  const seekMiddle = getScriptCueSeekTime(cues, 1, 100);
  assert.ok(seekMiddle !== null && seekMiddle > 0 && seekMiddle < 30);
  assert.equal(countScriptWords(prose), 34);
});
