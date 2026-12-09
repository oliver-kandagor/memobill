Natural-language transaction entry (text, voice, receipt photo).

```jsx
<AIInputBar onSubmit={parse} onMic={listen} onCamera={snap} />
<AIInputBar state="listening" onStop={stop} />
<AIInputBar state="processing" transcript="cà phê 45k với Lan sáng nay" />
<AIInputBar state="error" onRetry={listen} />
```

Focus/listening/error use a 2px strong border; idle uses the 1px control border. Focus shows the blinking block cursor.
