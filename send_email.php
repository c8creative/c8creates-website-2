<?php
$mail_to_send_to = "josh@c8creates.com";
$from_email = "noreply@c8creates.com"; // Must be an email address associated with your domain on Namecheap

$sendflag = $_POST['sendflag'] ?? null; // Use null coalescing operator for safety
$name = $_POST['name'] ?? '';
$email_address = $_POST['email'] ?? ''; // Visitor's email
$subject_from_form = $_POST['subject'] ?? 'No Subject Provided'; // Subject from form
$message_from_form = $_POST['message'] ?? '';

if ( $sendflag == "send" ) {
    if (empty($name) || empty($email_address) || empty($message_from_form)) {
        // Basic validation - you might want to add more robust validation
        $response_message = "Error: Please fill in all required fields (Name, Email, Message). <a href='javascript:history.back()'>Go back and try again</a>.";
    } elseif (!filter_var($email_address, FILTER_VALIDATE_EMAIL)) {
        $response_message = "Error: Invalid email format. <a href='javascript:history.back()'>Go back and try again</a>.";
    } else {
        // Construct the email message body
        $email_body = "You have received a new message from your website contact form:

";
        $email_body .= "Name: " . htmlspecialchars($name) . "
";
        $email_body .= "Email: " . htmlspecialchars($email_address) . "
";
        $email_body .= "Subject: " . htmlspecialchars($subject_from_form) . "
";
        $email_body .= "Message:
" . htmlspecialchars($message_from_form) . "
";

        // Set headers
        // The "From" header uses $from_email (server-associated email)
        // The "Reply-To" header uses $email_address (visitor's email)
        $headers = "From: " . $from_email . "
" .
                   "Reply-To: " . $email_address . "
" .
                   "X-Mailer: PHP/" . phpversion();

        // Send the email
        // The subject of the email sent to you will be $subject_from_form
        $mail_sent = mail($mail_to_send_to, $subject_from_form, $email_body, $headers);

        if ($mail_sent) {
            $response_message = "Thank you! Your message has been sent successfully. <a href='/contact.html'>Send another message?</a> Or <a href='/'>go to homepage</a>.";
        } else {
            $response_message = "Message could not be sent. There was an error processing your request. Please try again later. <a href='javascript:history.back()'>Go back and try again</a>.";
        }
    }
} else {
    // If the script is accessed directly without POST data or correct sendflag
    $response_message = "Invalid request. Please submit the form through the contact page. <a href='/contact.html'>Go to contact page</a>.";
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Form Submission</title>
    <link rel="stylesheet" href="style.css"> <!-- Link your existing stylesheet -->
    <style>
        body { display: flex; justify-content: center; align-items: center; min-height: 100vh; text-align: center; }
        .submission-status { background-color: var(--dark-theme-card-bg); padding: 2rem; border-radius: var(--radius); box-shadow: 0 4px 12px rgba(0,0,0,0.1); max-width: 500px; }
        .submission-status h1 { font-size: 1.5rem; margin-bottom: 1rem; color: var(--dark-theme-text-primary); }
        .submission-status p { color: var(--dark-theme-text-secondary); line-height: 1.6; }
        .submission-status a { color: var(--accent-color); text-decoration: underline; }
    </style>
</head>
<body class="antialiased">
    <div class="submission-status">
        <h1>Submission Status</h1>
        <p><?php echo $response_message; ?></p>
    </div>
</body>
</html> 