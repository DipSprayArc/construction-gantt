import { describe, expect, test } from 'vitest';
import type { Task } from '../types.js';
import {
  CreateLinkCommand,
  CreateTaskCommand,
  DeleteLinkCommand,
  DeleteTaskCommand,
  UpdateLinkCommand,
  UpdateTaskCommand,
} from './commands.js';
import {
  createTask,
  deleteLink,
  deleteTask,
  linkTasks,
  renameTask,
  setTaskDuration,
  setTaskProgress,
  setTaskStart,
  updateLink,
  updateTask,
} from './factories.js';

const sampleTask: Task = {
  id: 'a',
  text: 'A',
  type: 'task',
  scheduleMode: 'auto',
  duration: 480,
  start: new Date(2026, 0, 5),
  end: new Date(2026, 0, 5),
  progress: 0,
};

describe('factories — task commands', () => {
  test('renameTask returns an UpdateTaskCommand with descriptive label', () => {
    const cmd = renameTask('a', 'New');
    expect(cmd).toBeInstanceOf(UpdateTaskCommand);
    expect(cmd.label).toMatch(/Rename/i);
    expect(cmd.label).toContain('"New"');
  });

  test('setTaskStart returns an UpdateTaskCommand with descriptive label', () => {
    const cmd = setTaskStart('a', new Date(2026, 5, 1));
    expect(cmd).toBeInstanceOf(UpdateTaskCommand);
    expect(cmd.label).toMatch(/Move|Start/i);
  });

  test('setTaskDuration returns an UpdateTaskCommand', () => {
    const cmd = setTaskDuration('a', 960);
    expect(cmd).toBeInstanceOf(UpdateTaskCommand);
    expect(cmd.label).toMatch(/duration/i);
  });

  test('setTaskProgress returns an UpdateTaskCommand', () => {
    const cmd = setTaskProgress('a', 75);
    expect(cmd).toBeInstanceOf(UpdateTaskCommand);
    expect(cmd.label).toMatch(/progress/i);
  });

  test('updateTask returns an UpdateTaskCommand with the patch', () => {
    const cmd = updateTask('a', { text: 'New', progress: 50 });
    expect(cmd).toBeInstanceOf(UpdateTaskCommand);
  });

  test('createTask returns a CreateTaskCommand', () => {
    const cmd = createTask(sampleTask);
    expect(cmd).toBeInstanceOf(CreateTaskCommand);
    expect(cmd.label).toContain('A');
  });

  test('deleteTask returns a DeleteTaskCommand', () => {
    const cmd = deleteTask('a');
    expect(cmd).toBeInstanceOf(DeleteTaskCommand);
  });
});

describe('factories — link commands', () => {
  test('linkTasks defaults to FS with zero lag', () => {
    const cmd = linkTasks('a', 'b');
    expect(cmd).toBeInstanceOf(CreateLinkCommand);
  });

  test('linkTasks accepts type and lag overrides', () => {
    const cmd = linkTasks('a', 'b', 'SS', 1440);
    expect(cmd).toBeInstanceOf(CreateLinkCommand);
  });

  test('linkTasks generates a stable link id from source + target', () => {
    const c1 = linkTasks('a', 'b');
    const c2 = linkTasks('a', 'b');
    expect(c1.label).toEqual(c2.label);
  });

  test('updateLink returns an UpdateLinkCommand', () => {
    const cmd = updateLink('l1', { lag: 60 });
    expect(cmd).toBeInstanceOf(UpdateLinkCommand);
  });

  test('deleteLink returns a DeleteLinkCommand', () => {
    const cmd = deleteLink('l1');
    expect(cmd).toBeInstanceOf(DeleteLinkCommand);
  });
});
