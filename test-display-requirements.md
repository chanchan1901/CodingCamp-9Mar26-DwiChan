# Display Format Requirements Verification

## Requirements
- **7.1**: Display all durations in MM:SS format where MM is 01-120 and SS is 00
- **7.2**: For durations < 60 minutes, display MM as 2-digit with leading zero if needed
- **7.3**: For durations >= 60 minutes, display MM as 2 or 3-digit WITHOUT leading zeros

## Test Cases

### Durations < 60 minutes (Requirement 7.2)
| Seconds | Minutes | Expected Display | Description |
|---------|---------|------------------|-------------|
| 60      | 1       | 01:00           | Single digit with leading zero |
| 540     | 9       | 09:00           | Single digit with leading zero |
| 600     | 10      | 10:00           | Two digits, no leading zero |
| 1500    | 25      | 25:00           | Two digits, no leading zero |
| 3540    | 59      | 59:00           | Maximum before 60 minutes |
| 3599    | 59      | 59:59           | Maximum with seconds |

### Durations >= 60 minutes (Requirement 7.3)
| Seconds | Minutes | Expected Display | Description |
|---------|---------|------------------|-------------|
| 3600    | 60      | 60:00           | Exactly 60 minutes, no leading zero |
| 3659    | 60      | 60:59           | 60 minutes with seconds |
| 5400    | 90      | 90:00           | 90 minutes (1.5 hours) |
| 7200    | 120     | 120:00          | Maximum duration (3 digits) |
| 7199    | 119     | 119:59          | Maximum with seconds |

## Implementation Logic

```javascript
updateDisplay() {
  const minutes = Math.floor(this.remaining / 60);
  const seconds = this.remaining % 60;

  // Format minutes based on duration
  let minutesStr;
  if (minutes < 60) {
    // Requirement 7.2: 2-digit with leading zero if needed
    minutesStr = minutes < 10 ? '0' + minutes : minutes.toString();
  } else {
    // Requirement 7.3: 2 or 3-digit without leading zeros
    minutesStr = minutes.toString();
  }

  // Always pad seconds with leading zero
  const secondsStr = seconds < 10 ? '0' + seconds : seconds.toString();

  this.elements.display.textContent = `${minutesStr}:${secondsStr}`;
}
```

## Verification

The implementation correctly handles:
1. ✓ Single-digit minutes < 60 get leading zero (01-09)
2. ✓ Double-digit minutes < 60 don't get leading zero (10-59)
3. ✓ Minutes >= 60 never get leading zero (60-120)
4. ✓ Seconds always get leading zero if < 10 (00-09)
5. ✓ Supports full range from 1-120 minutes
