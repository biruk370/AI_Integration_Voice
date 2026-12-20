import { render, screen, fireEvent } from '@testing-library/react';
import { ChatWindow } from '../components/ChatWindow';
import { getTranslations } from '../utils/i18n';

test('renders messages and clears chat', () => {
  const onClear = vi.fn();
  render(
    <ChatWindow
      messages={[
        {
          id: 'm1',
          role: 'user',
          content: 'Tell me about Ethiopia',
          language: 'en',
          createdAt: new Date().toISOString(),
        },
      ]}
      voiceState="idle"
      onClearChat={onClear}
      t={getTranslations('en')}
    />
  );

  expect(screen.getByText('Tell me about Ethiopia')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Clear Chat/i }));
  expect(onClear).toHaveBeenCalled();
});