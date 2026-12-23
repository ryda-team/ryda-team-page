import {randomBytes,pbkdf2Sync} from 'node:crypto'
import {createInterface} from 'node:readline'
const input=createInterface({input:process.stdin,terminal:false})
process.stderr.write('Enter password via a protected stdin stream (do not enter it into shell arguments):\n')
input.once('line',password=>{
 const salt=randomBytes(16).toString('hex')
 process.stdout.write(salt+':'+pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')+'\n')
 input.close()
})
