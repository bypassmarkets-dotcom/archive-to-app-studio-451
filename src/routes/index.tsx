import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "6 ตำบล อ.วังสามหมอ — สำรวจอุดรธานี 3 มิติ" },
      {
        name: "description",
        content:
          "บินชมวังสามหมอและแลนด์มาร์กในจังหวัดอุดรธานีแบบสามมิติ เลือกสถานที่ ขับรถบัสบิน และปรับเวลาและสภาพอากาศได้",
      },
      { property: "og:title", content: "6 ตำบล อ.วังสามหมอ — สำรวจอุดรธานี 3 มิติ" },
      {
        property: "og:description",
        content: "สำรวจอุดรธานีและแลนด์มาร์กต่าง ๆ แบบสามมิติ พร้อมทัวร์และการขับรถบัสบิน",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="experience-shell" aria-label="6 ตำบล อำเภอวังสามหมอ แบบสามมิติ">
      <iframe
        className="experience-frame"
        data-testid="scene-experience"
        src="/experience/index.html"
        title="แผนที่สามมิติและทัวร์สถานที่ในจังหวัดอุดรธานี"
        allow="fullscreen; gamepad; accelerometer; gyroscope; autoplay"
      />
    </main>
  );
}
