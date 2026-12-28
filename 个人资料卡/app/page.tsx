'use client';

import ProfileCard from "@/components/ProfileCard";

export default function HomePage() {
  return (
    <ProfileCard
      name="梁家睿"
      title="AI × IoT 探索者"
      handle="liangjiarui"
      status="Online"
      contactText="Contact Me"
      avatarUrl="/hero.png"
      showUserInfo
      enableTilt={true}
      enableMobileTilt
      onContactClick={() => console.log("Contact clicked")}
      iconUrl="/assets/demo/iconpattern.png"
      behindGlowEnabled
      innerGradient="linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)"
    />
  );
}
