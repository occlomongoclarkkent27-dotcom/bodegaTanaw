<?php echo "UPDATE users SET password_hash = '" . password_hash("student@123", PASSWORD_DEFAULT) . "' WHERE role = 'picker';";
