import { render, screen, fireEvent } from "@testing-library/react";
import { LanguageSelector } from "../components/LanguageSelector";

test("switches language between English and Amharic", () => {
  const onChange = vi.fn();
  render(<LanguageSelector value="en-US" onChange={onChange} />);

  fireEvent.click(screen.getByRole("button", { name: /አማርኛ/i }));
  expect(onChange).toHaveBeenCalledWith("am-ET");
});