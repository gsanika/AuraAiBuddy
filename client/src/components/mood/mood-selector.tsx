import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

interface MoodSelectorProps {
  onSelectMood: (mood: string, note?: string) => void;
  disabled?: boolean;
}

const moods = [
  { value: "happy", label: "Happy", emoji: "😊", color: "mood-happy" },
  { value: "excited", label: "Excited", emoji: "🎉", color: "mood-excited" },
  { value: "content", label: "Content", emoji: "😌", color: "mood-content" },
  { value: "neutral", label: "Neutral", emoji: "😐", color: "mood-neutral" },
  { value: "sad", label: "Sad", emoji: "😢", color: "mood-sad" },
  { value: "stressed", label: "Stressed", emoji: "😰", color: "mood-stressed" },
  { value: "anxious", label: "Anxious", emoji: "😟", color: "mood-anxious" },
];

export default function MoodSelector({ onSelectMood, disabled }: MoodSelectorProps) {
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    if (selectedMood) {
      onSelectMood(selectedMood, note || undefined);
      setSelectedMood("");
      setNote("");
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-foreground mb-4" data-testid="text-mood-title">How are you feeling?</h3>
        
        <div className="grid grid-cols-2 gap-3 mb-4">
          {moods.map((mood) => (
            <Button
              key={mood.value}
              variant={selectedMood === mood.value ? "default" : "outline"}
              className="flex items-center space-x-2 p-3 h-auto"
              onClick={() => setSelectedMood(mood.value)}
              disabled={disabled}
              data-testid={`button-mood-${mood.value}`}
            >
              <span className="text-lg">{mood.emoji}</span>
              <span className="text-sm">{mood.label}</span>
            </Button>
          ))}
        </div>

        <div className="mb-4">
          <label htmlFor="mood-note" className="block text-sm font-medium text-muted-foreground mb-2">
            What's on your mind? (optional)
          </label>
          <Textarea
            id="mood-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share your thoughts..."
            className="min-h-20"
            disabled={disabled}
            data-testid="textarea-mood-note"
          />
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full"
          disabled={!selectedMood || disabled}
          data-testid="button-submit-mood"
        >
          Update Mood
        </Button>
      </CardContent>
    </Card>
  );
}
