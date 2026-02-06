import mysql.connector

obj=mysql.connector.connect(host="dbhost.cs.man.ac.uk", user="h43643ar", password="WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk", database="h43643ar")
cur=obj.cursor()
#cur.execute("INSERT INTO questions VALUES({},'{}','{}')".format(1,"Why is kilburn called kilburn","Idk honestly"))
#obj.commit()
cur.execute("select * from questions")
data=cur.fetchall()
for i in data:
    print(i)
obj.close()


#QNO, QUESTION, ANSWER