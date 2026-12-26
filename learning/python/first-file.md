# Desktop stop • Which file did Python run?

A teammate sees the old sign after changing today's departure. Can you reproduce that problem, find the right file and repair a typo? Allow about 15 minutes. Use a new, empty folder and a plain text editor.

## Make a real file

1. Create a folder named `departures`. On Windows, turn on **File name extensions** in File Explorer under **View → Show**. Open the folder and choose **Open in Terminal**. On macOS or Linux, open a terminal in the folder. A terminal is a window where you give commands to the computer.
2. Type the version command below and press Enter. If the result does not say Python 3.10 or newer, use the browser exercises until an appropriate Python 3 installation is available. A line that starts with `>>>` means you are inside Python. Type `exit()` and press Enter before trying a terminal command.
3. In your editor create `sign.py` inside `departures`. Save as plain text. In Notepad choose **All files** in the Save As dialog. Check that the name ends exactly in `.py`. Copy just the two lines below.

```python
print("East")
print("Platform 6")
```

| Action in the terminal | Windows PowerShell | macOS or Linux |
| --- | --- | --- |
| Check the Python version | `py -3 --version` | `python3 --version` |
| List files here | `Get-ChildItem` | `ls` |
| Read the saved version | `Get-Content sign.py` | `cat sign.py` |
| Run the saved version | `py -3 sign.py` | `python3 sign.py` |

Read the folder listing. If the name is `sign.py.txt`, correct it first. If no file appears, check where you saved it. Run the file. You should see East and then Platform 6 on the next line. The command goes in the terminal. The two print calls belong in the editor.

## Make a prediction before you run

1. Change 6 to 8 in the editor. If your editor saves automatically, temporarily turn that off in this new file, or skip the unsaved step. Run the command before saving. Compare the editor with the terminal's **Read the saved version** result. Which value does Python see?
2. Save and run again. Only the platform should change. Now remove the closing quotation mark after 8 and save. Which line do you expect Python to point to? Run the file, find the filename and line number in the message, then restore the missing character.
3. Create another file in the same folder named `backup.py` with a different destination. Change the destination in one file. Run each by name. Explain why an edit can be saved correctly while the old sign still appears.
4. Close the editor, open a new terminal in the folder and run the right file from memory. Ask a partner to choose a third platform. Make the change and demonstrate it without reopening the lesson.

**A good handoff** includes the filename, command and two output lines. Explain which observation ruled out a wrong folder, an unsaved edit and a syntax error. Leave out personal folder paths. [Return to the course](README.md).
