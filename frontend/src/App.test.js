import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import rootReducer from "./reducer";
import { LoginForm } from "./components/core/Auth/LoginForm";
import { SignupForm } from "./components/core/Auth/SignupForm";

const mockNavigate = jest.fn();

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ children, to }) => <a href={to}>{children}</a>,
    useNavigate: () => mockNavigate,
  }),
  { virtual: true }
);

jest.mock("./services/operations/authAPI", () => ({
  login: jest.fn(() => ({ type: "auth/loginMock" })),
  sendOtp: jest.fn(() => ({ type: "auth/sendOtpMock" })),
}));

jest.mock("react-hot-toast", () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
    loading: jest.fn(),
    dismiss: jest.fn(),
  },
}));

function renderWithStore(ui) {
  const store = configureStore({ reducer: rootReducer });
  return render(<Provider store={store}>{ui}</Provider>);
}

test("LoginForm marks email and password as required inputs", () => {
  renderWithStore(<LoginForm />);
  expect(screen.getByPlaceholderText(/enter email address/i)).toBeRequired();
  expect(screen.getByPlaceholderText(/enter password/i)).toBeRequired();
  expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
});

test("SignupForm shows validation error when passwords do not match", () => {
  const { sendOtp } = require("./services/operations/authAPI");
  renderWithStore(<SignupForm />);

  fireEvent.change(screen.getByPlaceholderText(/enter first name/i), {
    target: { value: "Aarav" },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter last name/i), {
    target: { value: "Sharma" },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter email address/i), {
    target: { value: "aarav@example.com" },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
    target: { value: "Password123" },
  });
  fireEvent.change(screen.getByPlaceholderText(/confirm password/i), {
    target: { value: "Mismatch123" },
  });

  fireEvent.click(screen.getByRole("button", { name: /create account/i }));

  expect(toast.error).toHaveBeenCalledWith("Passwords do not match", expect.objectContaining({ id: "eduhub:error:Passwords do not match" }));
  expect(sendOtp).not.toHaveBeenCalled();
});
