import { render, screen, fireEvent } from '@testing-library/react';
import { HistorySidebar } from '../components/HistorySidebar';
import { getTranslations } from '../utils/i18n';

test('supports selecting, creating, and deleting conversations', () => {
  const onSelect = vi.fn();
  const onNew = vi.fn();
  const onDelete = vi.fn();

  render(
    <HistorySidebar
      sessions={[{ id: 's1', title: 'Ethiopia Facts' }]}
      activeSessionId="s1"
      onSelectSession={onSelect}
      onNewChat={onNew}
      onDeleteSession={onDelete}
      isOpen={true}
      onClose={vi.fn()}
      t={getTranslations('en')}
    />
  );

  fireEvent.click(screen.getByText('Ethiopia Facts'));
  expect(onSelect).toHaveBeenCalledWith('s1');

  fireEvent.click(screen.getByRole('button', { name: /\+ New Chat/i }));
  expect(onNew).toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: /Delete conversation: Ethiopia Facts/i }));
  expect(onDelete).toHaveBeenCalledWith('s1');
});