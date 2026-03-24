% BookBridge CV Class - Deedy-inspired two-column layout
% Compatible with pdflatex, no external class dependencies
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{bookbridge-cv}[2024 BookBridge Professional CV]

\LoadClass[10pt,letterpaper]{article}

% ------- Packages -------
\usepackage[top=0.45in, bottom=0.45in, left=0.5in, right=0.5in]{geometry}
\usepackage[T1]{fontenc}
\usepackage[utf8]{inputenc}
\usepackage[hidelinks]{hyperref}
\usepackage{color}

% Sans-serif default (Helvetica, similar feel to Lato)
\usepackage[scaled=0.92]{helvet}
\renewcommand{\familydefault}{\sfdefault}

% No page numbers
\pagestyle{empty}

% No paragraph indent
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}

% ------- Colors -------
\definecolor{bbgray}{RGB}{90,90,90}
\definecolor{bblight}{RGB}{140,140,140}
\definecolor{bbline}{RGB}{60,60,60}

% ------- Name / Header -------
\newcommand{\namesection}[3]{%
  \begin{center}
    {\fontsize{34}{36}\selectfont\bfseries #1\ }%
    {\fontsize{34}{36}\selectfont\mdseries #2}\\[4pt]%
    {\color{bbgray}\small #3}%
  \end{center}
  {\color{bbline}\rule{\linewidth}{0.6pt}}%
  \vspace{6pt}%
}

% ------- Section header -------
\newcommand{\bbsection}[1]{%
  \vspace{8pt}%
  {\fontsize{11}{13}\selectfont\bfseries\MakeUppercase{#1}}%
  \vspace{1pt}%
  {\color{bbline}\rule{\linewidth}{0.5pt}}%
  \vspace{2pt}%
}
\renewcommand{\section}[1]{\bbsection{#1}}
\newcommand{\subsection}[1]{%
  \vspace{3pt}%
  {\fontsize{9}{11}\selectfont\bfseries\color{bbgray}\MakeUppercase{#1}}\\[-2pt]%
}

% ------- Entry commands (right column) -------
\newcommand{\runsubsection}[1]{%
  {\fontsize{10.5}{12}\selectfont\bfseries\MakeUppercase{#1}}%
}
\newcommand{\descript}[1]{%
  {\fontsize{10}{12}\selectfont\mdseries\color{bbgray} #1}%
}
\newcommand{\location}[1]{%
  \vspace{1pt}%
  {\fontsize{9}{11}\selectfont\itshape\color{bblight} #1}\\%
  \vspace{1pt}%
}

% ------- Spacing -------
\newcommand{\sectionsep}{\vspace{5pt}}

% ------- Tight bullet list -------
\newenvironment{tightemize}{%
  \vspace{-4pt}%
  \begin{list}{\textbullet}{%
    \setlength{\leftmargin}{10pt}%
    \setlength{\itemsep}{1pt}%
    \setlength{\parsep}{0pt}%
    \setlength{\topsep}{2pt}%
    \fontsize{9.5}{11}\selectfont%
  }%
}{%
  \end{list}%
  \vspace{-2pt}%
}
