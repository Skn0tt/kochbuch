CREATE TABLE `rezepte` (
	`slug` text PRIMARY KEY NOT NULL,
	`titel` text NOT NULL,
	`beschreibung` text DEFAULT '' NOT NULL,
	`foto` text,
	`erstellt_am` integer NOT NULL,
	`aktualisiert_am` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `wochenplan` (
	`id` text PRIMARY KEY NOT NULL,
	`rezept_slug` text NOT NULL,
	`status` text DEFAULT 'geplant' NOT NULL,
	FOREIGN KEY (`rezept_slug`) REFERENCES `rezepte`(`slug`) ON UPDATE no action ON DELETE cascade
);
