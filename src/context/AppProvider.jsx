import { AuthProvider } from "./AuthContext";
import { BookingProvider } from "./BookingProvider";
import { ColorProvider } from "./ColorContext";
import { SocketProvider } from "./SocketContext";

export function AppProvider({ children }) {
  return (
    <AuthProvider>
      <BookingProvider>
        <ColorProvider>{children}</ColorProvider>
      </BookingProvider>
    </AuthProvider>
  );
}
