CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`candidateId` int NOT NULL,
	`companyId` int NOT NULL,
	`aiMatchScore` float,
	`stage` enum('new','screening','interview','offer','hired','rejected') DEFAULT 'new',
	`coverLetter` text,
	`notes` text,
	`appliedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `candidate_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fullName` varchar(200),
	`titleAr` varchar(200),
	`titleEn` varchar(200),
	`location` varchar(200),
	`phone` varchar(30),
	`cvUrl` text,
	`cvKey` text,
	`aiScore` float,
	`skills` json,
	`experienceYears` int,
	`education` text,
	`summary` text,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `candidate_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nameAr` varchar(200) NOT NULL,
	`nameEn` varchar(200),
	`logo` text,
	`website` text,
	`industry` varchar(100),
	`size` enum('1-10','11-50','51-200','201-500','500+'),
	`country` varchar(100),
	`city` varchar(100),
	`description` text,
	`isVerified` boolean DEFAULT false,
	`plan` enum('free','starter','growth','pro') DEFAULT 'free',
	`planExpiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cv_analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`candidateId` int NOT NULL,
	`cvUrl` text,
	`aiScore` float,
	`skills` json,
	`experienceYears` int,
	`education` text,
	`strengths` json,
	`improvements` json,
	`topMatches` json,
	`rawAnalysis` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cv_analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`titleAr` varchar(200) NOT NULL,
	`titleEn` varchar(200),
	`slug` varchar(250),
	`descriptionAr` text,
	`descriptionEn` text,
	`requirementsAr` text,
	`requirementsEn` text,
	`skills` json,
	`location` varchar(200),
	`country` varchar(100),
	`type` enum('full_time','part_time','remote','contract','internship') DEFAULT 'full_time',
	`salaryMin` int,
	`salaryMax` int,
	`currency` varchar(10) DEFAULT 'SAR',
	`experienceMin` int,
	`experienceMax` int,
	`status` enum('draft','active','paused','closed') DEFAULT 'active',
	`isFeatured` boolean DEFAULT false,
	`viewsCount` int DEFAULT 0,
	`applicationsCount` int DEFAULT 0,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `jobs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`plan` enum('free','starter','growth','pro') NOT NULL,
	`billingPeriod` enum('monthly','annual') DEFAULT 'monthly',
	`status` enum('active','cancelled','expired') DEFAULT 'active',
	`startsAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('candidate','company','admin') DEFAULT 'candidate';