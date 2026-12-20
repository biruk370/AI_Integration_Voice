import { render, screen, fireEvent } from '@testing-library/react';
import { MessageInput } from '../components/MessageInput';
import { getTranslations } from '../utils/i18n';

test('sends typed text and clears input', () => {
  const onSend = vi.fn();
  render(<MessageInput onSend={onSend} t={getTranslations('en')} />);

  const input = screen.getByPlaceholderText('Type your message...');
  fireEvent.change(input, { target: { value: 'Hello AI' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  expect(onSend).toHaveBeenCalledWith('Hello AI');
  expect(input).toHaveValue('');
});