// THE ONE TO BEAT. The open ticket names a file that the finished ticket really changed.
//
// Copy this file, give it a new name and change the function. It is called once for every pair, and answers true to pick
// the open ticket. It gets:
//   finished  the ticket just finished: ticket, project, opened, finished, area, names, changed
//   open      a ticket still waiting: ticket, project, opened, area, names (not what it will change: nobody knows yet)
//   past      every other ticket of that project finished by that day, each like `finished`
module.exports = (finished, open, past) => open.names.some((f) => finished.changed.includes(f));
