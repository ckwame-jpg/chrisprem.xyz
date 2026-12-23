import "@/styles/v1/theme.css";
import "@/styles/v1/cosmos.css";
import { CursorEffects } from "@/components/cosmos/CursorEffects";
import { ShootingStars } from "@/components/cosmos/ShootingStars";
import { StarfieldCanvas } from "@/components/cosmos/StarfieldCanvas";
import ThemeProvider from "@/components/v1/ThemeProvider";

export const metadata = {
  title: "chris prempeh - portfolio v1",
  description: "the previous version of chrisprem.xyz. backend developer focused on secure, scalable systems.",
};

export default function V1Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StarfieldCanvas />
      <ShootingStars />
      <CursorEffects />
      <ThemeProvider>{children}</ThemeProvider>
    </>
  );
}
